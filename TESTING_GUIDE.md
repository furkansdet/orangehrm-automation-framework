# Comprehensive Testing Guide

## 🎯 Quick Start

### Verify Installation
```bash
npm install
npx playwright install
npm run test:smoke
```

### First Test Run
```bash
# Run tests in headed mode to see what's happening
npm run test:headed

# View interactive UI
npm run test:ui

# Generate report after run
npm run report
```

---

## 🧪 Test Anatomy

Every test in this framework follows this pattern:

```typescript
test('should do something specific', async ({ page }) => {
  // 1. SETUP - Create page objects
  const loginPage = new LoginPage(page);
  
  // 2. PRECONDITION - Set up initial state
  await loginPage.navigateToLoginPage();
  await loginPage.login(username, password);
  
  // 3. ACTION - Perform the actual test
  await employeePage.createEmployee(data);
  
  // 4. ASSERT - Verify results
  expect(result).toBe(expectedValue);
  
  // 5. CLEANUP - Done automatically
});
```

---

## 📝 Writing Your First Test

### Step 1: Create Page Object

File: `src/pages/my-page.ts`

```typescript
import { Page, Locator } from '@playwright/test';
import { WaitHelper } from '../utils/wait-helper';

export class MyPage {
  readonly page: Page;
  readonly myButton: Locator;
  readonly myInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.myButton = page.locator('button:has-text("Click Me")');
    this.myInput = page.locator('input[name="myInput"]');
  }

  async fillAndSubmit(text: string): Promise<void> {
    await this.myInput.fill(text);
    await this.myButton.click();
    await WaitHelper.smartWait(this.page);
  }
}
```

### Step 2: Create Test

File: `src/tests/e2e/my-feature.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { MyPage } from '../../pages/my-page';

test.describe('My Feature', () => {
  test('should do something', async ({ page }) => {
    const myPage = new MyPage(page);
    
    await page.goto('/my-page');
    await myPage.fillAndSubmit('test input');
    
    expect(await page.textContent('success')).toBeTruthy();
  });
});
```

### Step 3: Run Test

```bash
npx playwright test src/tests/e2e/my-feature.spec.ts
```

---

## 🔍 Locator Strategies

### Best Practices

```typescript
// ✅ GOOD - Semantic, accessible
page.locator('button:has-text("Submit")');
page.locator('[role="button"]');
page.locator('input[name="email"]');

// ✅ GOOD - Data attributes (recommended)
page.locator('[data-testid="employee-list"]');

// ⚠️ ACCEPTABLE - Class-based (brittle)
page.locator('.btn.btn-primary');

// ❌ AVOID - XPath (hard to maintain)
page.locator('//button[@class="submit"]');

// ❌ AVOID - Index-based (fragile)
page.locator('button').nth(0);
```

### Adding Test IDs to HTML

If you have control of the application:

```html
<!-- Application code -->
<button data-testid="add-employee">Add Employee</button>
<input data-testid="search-box" placeholder="Search...">
```

Then in tests:

```typescript
const addButton = page.locator('[data-testid="add-employee"]');
const searchBox = page.locator('[data-testid="search-box"]');
```

---

## ⏱️ Wait Strategies

### Never Use Hard-Coded Waits

```typescript
// ❌ FLAKY
await page.waitForTimeout(2000);
await button.click();

// ✅ STABLE
await WaitHelper.waitForVisibility(button);
await button.click();
```

### Wait Helper Methods

```typescript
// Wait for element to exist and be visible
await WaitHelper.waitForVisibility(locator, 5000);

// Wait for navigation to complete
await WaitHelper.waitForNavigation(page, async () => {
  await button.click();
});

// Wait for URL to match pattern
await WaitHelper.waitForUrl(page, /\/employees\/\d+/);

// Smart wait (combines network and time)
await WaitHelper.smartWait(page, 500);

// Wait for custom condition
await WaitHelper.waitForFunction(page, async () => {
  const count = await page.locator('tr').count();
  return count > 0;
}, 5000);
```

---

## 🔄 Retry Strategies

### Automatic Retry for Flaky Operations

```typescript
// Retry with exponential backoff
await RetryHelper.executeWithRetry(
  async () => {
    // This operation will retry up to 3 times
    await apiClient.fetchData();
  },
  3,        // max retries
  1000,     // initial delay (ms)
  'Fetch Data'
);
```

### Polling for Conditions

```typescript
// Poll until condition is true
await RetryHelper.waitUntilTrue(
  async () => {
    const status = await getEmployeeStatus(employeeId);
    return status === 'Active';
  },
  10000,    // timeout
  500,      // poll interval
  'Employee becomes active'
);

// Poll and validate result
await RetryHelper.pollUntil(
  async () => await apiClient.getEmployee(id),
  (result) => result.status === 'ACTIVE',
  5000,
  500,
  'API returns active employee'
);
```

---

## 📸 Screenshots & Videos

### Automatic Capture

The framework automatically captures:

```typescript
// Configured in playwright.config.ts
screenshot: 'only-on-failure',  // ✅ Automatic on failure
video: 'retain-on-failure',     // ✅ Automatic on failure
```

### Manual Capture

```typescript
// Capture full page screenshot
await ScreenshotHelper.captureScreenshot(page, 'my-test', 'state-name');

// Capture specific element
await ScreenshotHelper.captureElementScreenshot(
  page, 
  locator, 
  'my-test', 
  'button'
);

// Capture on failure (in test)
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== 'passed') {
    await ScreenshotHelper.captureScreenshot(
      page, 
      testInfo.title, 
      'failure'
    );
  }
});
```

### View Screenshots

```bash
# All screenshots saved to:
reports/screenshots/

# View with built-in server:
npm run report
```

---

## 🌐 API Testing

### Using API Client

```typescript
import { apiClient } from '../../api/api-client';
import config from '../../config/config';

test('should verify employee via API', async () => {
  // Authenticate
  await apiClient.authenticate(
    config.credentials.username,
    config.credentials.password
  );

  // Fetch employees
  const employees = await apiClient.getEmployees(0, 50);
  expect(employees.data).toBeDefined();

  // Get specific employee
  const employee = await apiClient.getEmployee('1');
  expect(employee.firstName).toBeTruthy();
});
```

### Generic Requests

```typescript
// GET
const data = await apiClient.get('/employees', { limit: 10 });

// POST
const result = await apiClient.post('/employees', { 
  firstName: 'John' 
});

// PUT
const updated = await apiClient.put('/employees/1', { 
  firstName: 'Jane' 
});

// DELETE
await apiClient.delete('/employees/1');
```

---

## 🏷️ Test Tags

### Tag Your Tests

```typescript
test('should create employee @smoke', async () => {});
test('should update employee @regression', async () => {});
test('should handle errors @api', async () => {});
```

### Run by Tag

```bash
# Smoke tests only
npm run test:smoke
# or
npx playwright test --grep @smoke

# Regression tests
npx playwright test --grep @regression

# NOT API tests
npx playwright test --grep -v @api
```

### Tag Combinations

```bash
# Smoke AND not API
npx playwright test --grep '@smoke' --grep -v '@api'

# Any of these
npx playwright test --grep '@smoke|@critical'
```

---

## 🔧 Configuration

### Environment Variables

Edit `.env`:

```bash
# Server
BASE_URL=https://opensource-demo.orangehrmlive.com
API_BASE_URL=https://opensource-demo.orangehrmlive.com/api/v2

# Credentials
TEST_USERNAME=Admin
TEST_PASSWORD=admin123

# Timeouts (milliseconds)
IMPLICIT_WAIT=5000
EXPLICIT_WAIT=10000
PAGE_LOAD_TIMEOUT=30000

# Retry
MAX_RETRIES=2
RETRY_DELAY=1000
```

### Different Environments

```bash
# Local testing
cp .env.example .env.local
# Edit .env.local with faster timeouts

# CI/CD
export BASE_URL=https://staging.orangehrm.com

# Production (careful!)
export BASE_URL=https://prod.orangehrm.com
```

### Playwright Config

Edit `playwright.config.ts`:

```typescript
use: {
  baseURL: process.env.BASE_URL,
  trace: 'on-first-retry',      // Collect trace for debugging
  screenshot: 'only-on-failure', // Capture on failure
  video: 'retain-on-failure',   // Record video
  actionTimeout: 10000,          // Max time for actions
},

// Parallel workers
workers: process.env.CI ? 1 : 4,

// Retries
retries: process.env.CI ? 2 : 0,
```

---

## 🐛 Debugging

### Debug Mode

```bash
# Interactive debugging
npm run test:debug

# With UI
npm run test:ui
```

### Inspect Elements

```typescript
test('debug test', async ({ page }) => {
  // Pause execution, inspect page
  await page.pause();
  
  // Or debug specific locator
  await locator.evaluate(el => console.log(el));
});
```

### Check Logs

```bash
# View Playwright logs
export PW_DEBUG=pw:api
npm run test

# Verbose output
npx playwright test --debug --reporter=list
```

### Network Inspection

```typescript
test('check API calls', async ({ page }) => {
  // Listen to all requests
  page.on('request', request => {
    console.log(`${request.method()} ${request.url()}`);
  });

  // Listen to responses
  page.on('response', response => {
    console.log(`${response.status()} ${response.url()}`);
  });

  // Perform actions
  await page.goto('/employees');
});
```

---

## 📊 Test Reports

### Generate Reports

```bash
# After running tests
npm run report

# Opens in browser:
# file:///<project>/playwright-report/index.html
```

### Report Contents

1. **Summary** - Total tests, passed, failed, skipped
2. **Test Results** - Each test with duration, status, logs
3. **Attachments** - Screenshots, videos, traces
4. **Timeline** - Visual test execution timeline

### Parse JSON Report

```bash
# View as formatted JSON
cat reports/results.json | jq '.stats'

# Get only failed tests
cat reports/results.json | jq '.tests[] | select(.status=="failed")'

# Count by status
cat reports/results.json | jq '.tests | group_by(.status)'
```

---

## 🚀 CI/CD Integration

### GitHub Actions

Tests run automatically on:
- Push to `main` or `develop`
- Pull requests
- Schedule (daily at 2 AM UTC)

### View Results

1. Go to GitHub Actions tab
2. Click workflow run
3. Download artifacts:
   - Screenshots
   - Videos
   - HTML reports
   - JSON results

### Troubleshoot CI Failures

```bash
# Download failure artifacts
# Compare with local runs

# Check .github/workflows/automation-tests.yml
# Run same commands locally:
npx playwright test --project=chromium
npx playwright test --project=firefox
```

---

## 📚 Best Practices Summary

### DO ✅
- ✅ Use descriptive test names
- ✅ Follow POM pattern
- ✅ Use smart waits
- ✅ Tag tests appropriately
- ✅ Capture screenshots on failure
- ✅ Keep tests independent
- ✅ Use retry for flaky operations
- ✅ Clean up test data

### DON'T ❌
- ❌ Hardcode timeouts
- ❌ Use sleep() or setTimeout()
- ❌ Share state between tests
- ❌ Over-complicate locators
- ❌ Test UI implementation details
- ❌ Mix concerns (UI + API in one test)
- ❌ Ignore failed assertions
- ❌ Use absolute paths in selectors

---

## 🆘 Common Issues & Solutions

### "Timeout waiting for element"
```bash
# Solution 1: Check locator
# Open browser dev tools, verify selector works

# Solution 2: Increase timeout
WaitHelper.waitForVisibility(locator, 15000)

# Solution 3: Use screenshot to debug
await ScreenshotHelper.captureScreenshot(page, 'test', 'debug')
```

### "Element is detached from DOM"
```bash
# Solution: Use fresh locator (Playwright handles this)
// ❌ WRONG
const element = page.$('button');
await navigate();
await element.click(); // Detached

// ✅ RIGHT
await page.locator('button').click(); // Fresh reference
```

### "Tests pass locally but fail in CI"
```bash
# Solution: Check environment differences
1. Run tests in headless mode locally
2. Verify .env configuration in CI
3. Check browser versions match
4. Review network/proxy settings
```

---

## 📞 Getting Help

1. **Check logs** - `npm run report` shows detailed errors
2. **View screenshots** - `reports/screenshots/` for visual debugging
3. **Read README** - Main documentation with architecture
4. **Check FLAKY_TESTS_MITIGATION.md** - Solutions for flaky tests

---

**Happy Testing!** 🎉
