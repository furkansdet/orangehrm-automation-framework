# Flaky Test Detection & Mitigation Strategy

## 📊 What Are Flaky Tests?

Flaky tests are tests that **fail intermittently** without any code changes. They pass sometimes and fail other times, making it difficult to trust test results.

### Why Flaky Tests Are Critical

| Impact | Description |
|--------|-------------|
| **Team Trust** | Engineers stop trusting automation |
| **Productivity Loss** | Manual re-runs waste developer time |
| **CI/CD Delays** | Pipeline instability blocks releases |
| **False Negatives** | Real bugs may be masked by failures |
| **Cost** | Increased operational overhead |

---

## 🔍 Flaky Test Detection

### 1. CI/CD Metrics

Monitor these indicators:

```bash
# In GitHub Actions logs:
- Failure rate per test
- Retry success rate
- Timing variations
- Environmental failures
```

**Analysis Script:**
```typescript
// Analyze test results
const results = JSON.parse(fs.readFileSync('reports/results.json', 'utf8'));
const flakyTests = results.stats.filter(test => test.retries > 0);
console.log(`Flaky tests: ${flakyTests.length}`);
```

### 2. Test Execution History

Track patterns:

```bash
# CI builds over time
Build #100: 2 failures (network-related)
Build #101: All pass
Build #102: 3 failures (same tests)
Build #103: 1 failure (UI test)

Pattern: Network and UI tests are flaky
```

### 3. Automated Detection

Use test tags and filtering:

```typescript
// Tag potentially flaky tests
test('load data from server @flaky-prone', async () => {
  // Test with external dependencies
});

// Run flaky-prone tests with more retries
test.describe('@flaky-prone', () => {
  test.retries(3); // Extra retries
  test.setTimeout(15000); // Longer timeout
});
```

---

## 🎯 Root Cause Analysis

### Common Flaky Test Patterns

#### 1. **Timing-Related Issues** (Most Common)

**Symptom:**
```
Test passes: 8/10 times
Error: "element not visible after 5s"
```

**Root Cause Analysis:**

| Issue | Indicator | Fix |
|-------|-----------|-----|
| Hard-coded waits | Intermittent timeouts | ❌ `setTimeout()` → ✅ `waitForVisibility()` |
| Network variance | Different response times | ❌ Fixed `500ms` → ✅ `waitForLoadState()` |
| Resource loading | Dynamic content | ❌ No wait → ✅ Element stability wait |

**Detection Code:**
```typescript
// ❌ FLAKY - Hard-coded wait
await page.waitForTimeout(2000);
await button.click(); // May fail if element loads in 2.5s

// ✅ STABLE - Smart wait
await button.waitFor({ state: 'visible', timeout: 10000 });
await button.click();
```

#### 2. **Race Conditions**

**Symptom:**
```
Error: "Stale element reference"
or "Element is detached from DOM"
```

**Root Cause:**
```typescript
// ❌ FLAKY - Element reference becomes stale
const element = await page.$('button');
await page.goto('/new-page'); // DOM changes
await element.click(); // FAIL: element is detached
```

**Fix:**
```typescript
// ✅ STABLE - Fresh reference each time
await page.locator('button').click(); // Playwright refreshes internally
```

#### 3. **External Dependencies**

**Symptom:**
```
Tests fail on slow network days
Pass on fast network days
```

**Root Cause:**
```typescript
// ❌ FLAKY - Assumes fast network
await apiCall(); // No timeout or retry
assert(result);

// ✅ STABLE - Handles network variance
await retry(() => apiCall(), { 
  maxAttempts: 3, 
  timeout: 30000 
});
```

#### 4. **Test Order Dependency**

**Symptom:**
```
Tests pass individually
Tests fail when run together
```

**Root Cause:**
```typescript
// ❌ FLAKY - Test depends on previous test
test('test2', async () => {
  expect(globalState.userId).toBeDefined(); // May be undefined
});

// ✅ STABLE - Each test is independent
test('test2', async () => {
  const userId = await createUser(); // Create fresh data
  expect(userId).toBeDefined();
});
```

#### 5. **Timing Assertions**

**Symptom:**
```
Test fails: "Expected 150ms, got 250ms"
Same hardware, different times
```

**Root Cause:**
```typescript
// ❌ FLAKY - Strict timing
const start = Date.now();
await operation();
expect(Date.now() - start).toBeLessThan(100); // Too strict

// ✅ STABLE - Realistic bounds
expect(Date.now() - start).toBeLessThan(5000); // Allow variance
```

---

## 🛠️ Mitigation Strategies

### Strategy 1: Smart Wait Mechanisms

Implemented in `src/utils/wait-helper.ts`:

```typescript
// PROBLEM: Hard-coded wait
await page.waitForTimeout(2000);

// SOLUTION: Smart wait
export class WaitHelper {
  static async waitForVisibility(
    locator: Locator, 
    timeout?: number
  ): Promise<void> {
    await locator.waitFor({ 
      state: 'visible', 
      timeout: timeout || 10000 
    });
  }

  static async smartWait(page: Page): Promise<void> {
    // Combine network and UI waits
    await page.waitForLoadState('networkidle').catch(() => {});
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}
```

**Usage:**
```typescript
// ✅ Replace timing issues
await WaitHelper.waitForVisibility(loginButton);
await WaitHelper.smartWait(page);
```

### Strategy 2: Retry Logic with Exponential Backoff

Implemented in `src/utils/retry-helper.ts`:

```typescript
export class RetryHelper {
  static async executeWithRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 2,
    delay: number = 1000
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn(); // Success
      } catch (error) {
        if (attempt === maxRetries) throw error;
        
        // Exponential backoff
        const waitTime = delay * Math.pow(2, attempt - 1);
        console.log(`Retry in ${waitTime}ms...`);
        await new Promise(r => setTimeout(r, waitTime));
      }
    }
  }
}
```

**Usage:**
```typescript
// ✅ Auto-retry flaky operations
await RetryHelper.executeWithRetry(
  async () => {
    await apiClient.login(user, pass);
  },
  3, // Max 3 attempts
  500 // Start with 500ms delay
);
```

### Strategy 3: Environment-Based Configuration

```typescript
// src/config/config.ts
export const config = {
  timeouts: {
    implicit: parseInt(process.env.IMPLICIT_WAIT || '5000'),
    explicit: parseInt(process.env.EXPLICIT_WAIT || '10000'),
    pageLoad: parseInt(process.env.PAGE_LOAD_TIMEOUT || '30000'),
  },
  retry: {
    maxRetries: parseInt(process.env.MAX_RETRIES || '2'),
    retryDelay: parseInt(process.env.RETRY_DELAY || '1000'),
  },
};
```

**Adjustments by Environment:**
```bash
# .env.ci (CI/CD - more strict)
EXPLICIT_WAIT=15000
MAX_RETRIES=3
RETRY_DELAY=2000

# .env.local (Local - faster)
EXPLICIT_WAIT=5000
MAX_RETRIES=1
RETRY_DELAY=500
```

### Strategy 4: Screenshot Capture on Failure

```typescript
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== 'passed') {
    // Capture state at failure
    await ScreenshotHelper.captureScreenshot(
      page, 
      testInfo.title, 
      'failure'
    );
  }
});
```

**Analysis:**
- Compare screenshots across runs
- Identify UI inconsistencies
- Spot race condition evidence

### Strategy 5: Test Isolation

```typescript
// ❌ FLAKY - Shared state
let userIdFromPreviousTest;

test('test1', async () => {
  userIdFromPreviousTest = await createUser();
});

test('test2', async () => {
  // Depends on test1 running first
  await updateUser(userIdFromPreviousTest);
});

// ✅ STABLE - Independent tests
test('test1', async () => {
  const userId = await createUser();
  await updateUser(userId);
});

test('test2', async () => {
  const userId = await createUser(); // Fresh data
  await deleteUser(userId);
});
```

### Strategy 6: API Testing Instead of UI

Some flakiness comes from UI elements. Use APIs for setup:

```typescript
test.beforeEach(async () => {
  // ✅ Use API for reliable setup
  const userId = await apiClient.createEmployee({
    firstName: 'Test',
    lastName: 'User',
  });

  // ✅ Only test UI for actual feature
  await uiTestFeature(userId);
});
```

---

## 📋 Implementation Checklist

### Phase 1: Detection (Week 1)

- [ ] Extract retry metrics from CI logs
- [ ] Identify tests with >20% failure rate
- [ ] Tag flaky tests with `@flaky`
- [ ] Document root causes

### Phase 2: Mitigation (Week 2-3)

- [ ] Replace hard-coded waits with smart waits
- [ ] Implement retry logic
- [ ] Add screenshot capture on failure
- [ ] Configure timeouts by environment

### Phase 3: Validation (Week 4)

- [ ] Run tests 10x in parallel
- [ ] Monitor CI pass rates
- [ ] Analyze timing distributions
- [ ] Update documentation

### Phase 4: Monitoring (Ongoing)

- [ ] Track flaky test metrics monthly
- [ ] Review failure patterns
- [ ] Update thresholds as needed
- [ ] Share learnings with team

---

## 📊 Monitoring Dashboard

Create a simple tracking system:

```typescript
// scripts/analyze-flakiness.js
const fs = require('fs');
const results = JSON.parse(fs.readFileSync('reports/results.json', 'utf8'));

const testFlakiness = {};
results.tests.forEach(test => {
  testFlakiness[test.title] = {
    runs: test.runs,
    failures: test.runs.filter(r => r.status === 'failed').length,
    flakinessPercent: (failures / runs * 100).toFixed(2),
  };
});

// Sort by flakiness
const sorted = Object.entries(testFlakiness)
  .sort((a, b) => b[1].flakinessPercent - a[1].flakinessPercent);

console.table(sorted);
```

---

## ✅ Verification Checklist

After implementing mitigation strategies, verify:

- [ ] No tests with >10% failure rate
- [ ] Average retry count < 1%
- [ ] 95% of tests pass on first run
- [ ] Screenshot artifacts show consistent UI
- [ ] Performance tests stable within ±10%
- [ ] No timeout-related errors in last 50 runs

---

## 🎓 Team Best Practices

### Code Review Checklist

When reviewing automation code:

```
- [ ] No Thread.sleep() or hardcoded timeouts?
- [ ] Uses WaitHelper for element waits?
- [ ] Implements RetryHelper for flaky operations?
- [ ] Test data is unique and isolated?
- [ ] No shared state between tests?
- [ ] Reasonable timeouts set (not too strict)?
- [ ] API used for setup when possible?
```

### Test Naming Convention

```typescript
// GOOD - Describes what and why
test('should create employee and verify in list', async () => {});

// BAD - Vague or implementation-focused
test('test creation flow', async () => {});
test('flaky test', async () => {});
```

### Commit Message Guidelines

```bash
# Good
git commit -m "fix: add retry logic to flaky login test
- Implements exponential backoff retry mechanism
- Reduces failure rate from 15% to 2%
- See: FLAKY_TESTS_MITIGATION.md"

# Bad
git commit -m "fix flaky test"
```

---

## 📚 References

### Documentation
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Test Retries](https://playwright.dev/docs/test-retries)
- [Debugging Tests](https://playwright.dev/docs/debug)

### External Resources
- [Flaky Tests at Google](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html)
- [The Flaky Test Problem](https://martinfowler.com/articles/testing-strategies.html)

---

**Last Updated**: 2024
**Framework Version**: 1.0.0
