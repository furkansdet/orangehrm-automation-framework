# OrangeHRM Automation Framework

> **Enterprise-Grade Automation Framework** for OrangeHRM with comprehensive end-to-end testing, API validation, performance testing, and CI/CD integration.

## 📋 Overview

A production-ready test automation framework demonstrating senior-level QA engineering practices including:

- **Page Object Model (POM)** architecture for maintainability
- **Comprehensive end-to-end testing** of employee lifecycle management
- **API-level verification** with structured client patterns
- **Performance testing** using K6 with threshold definitions
- **Smart wait mechanisms** and retry logic for flaky test mitigation
- **CI/CD integration** with GitHub Actions
- **Enterprise reporting** with screenshots, videos, and HTML reports
- **Scalable configuration management** for multi-environment support

---

## 🏗️ Architecture & Design

### Framework Structure

```
automation-framework/
├── .github/workflows/          # CI/CD pipeline definitions
├── src/
│   ├── pages/                  # Page Object Models (POM)
│   │   ├── login-page.ts
│   │   ├── dashboard-page.ts
│   │   └── employee-page.ts
│   ├── tests/
│   │   ├── e2e/               # End-to-end tests
│   │   └── api/               # API tests
│   ├── utils/                 # Reusable utilities
│   │   ├── wait-helper.ts     # Smart wait mechanisms
│   │   ├── retry-helper.ts    # Retry logic
│   │   └── screenshot-helper.ts
│   ├── api/                   # API client
│   │   └── api-client.ts
│   └── config/                # Configuration management
│       └── config.ts
├── k6/                        # Performance tests
├── reports/                   # Test reports and artifacts
├── .env.example               # Environment configuration
├── playwright.config.ts       # Playwright configuration
└── package.json
```

### Key Design Decisions

#### 1. **Page Object Model (POM)**
- **Why**: Separates test logic from page structure, improving maintainability and reducing duplication
- **How**: Each page is encapsulated in a class with locators and methods
- **Benefit**: Changes to UI only affect one place; tests remain stable

#### 2. **Smart Wait Mechanisms**
- **Why**: Handles dynamic content loading without hardcoding timeouts
- **How**: 
  - `WaitHelper.waitForVisibility()` - Wait for element to be visible
  - `WaitHelper.waitForNavigation()` - Wait for page navigation
  - `WaitHelper.smartWait()` - Combined network and time-based waiting
- **Benefit**: Reduces flaky tests and improves reliability

#### 3. **Retry Logic**
- **Why**: Handles transient failures common in web automation
- **How**: `RetryHelper.executeWithRetry()` automatically retries failed operations
- **Benefit**: Improves test stability in CI/CD environments

#### 4. **API Client Abstraction**
- **Why**: Centralizes HTTP requests for API testing and test data setup
- **How**: Axios-based client with authentication, interceptors, and error handling
- **Benefit**: Consistent API interaction pattern; easy to add new endpoints

#### 5. **Environment Configuration**
- **Why**: Enables multi-environment testing (dev, staging, prod)
- **How**: `.env` files + configuration object
- **Benefit**: Single codebase works across environments

#### 6. **Distributed Reporting**
- **Why**: Provides multiple views of test results
- **How**: HTML reports, JSON results, JUnit XML, videos, screenshots
- **Benefit**: Visibility for all stakeholders (developers, QA leads, management)

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js**: v18+ ([Download](https://nodejs.org/))
- **npm**: Installed with Node.js
- **Git**: For version control
- **K6**: For performance testing (optional, can install later)

### Installation

1. **Clone the repository** (or navigate to the project directory)
   ```bash
   git clone <repository-url>
   cd technical-test
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration if needed
   ```

5. **Verify installation**
   ```bash
   npx playwright --version
   npx playwright test --list
   ```

---

## 🎯 Execution Guide

### Running Tests Locally

#### E2E Tests
```bash
# Run all E2E tests
npm run test:e2e

# Run with UI mode (interactive)
npm run test:ui

# Run smoke tests only
npm run test:smoke

# Run in headed mode (see browser)
npm run test:headed

# Run with debugging
npm run test:debug

# Run in parallel (4 workers)
npm run test:parallel
```

#### API Tests
```bash
# Run only API tests
npm run test:api
```

#### Performance Tests
```bash
# Run K6 performance tests
npm run performance
```

#### All Tests
```bash
# Run all tests
npm run test
```

### Test Tags

Tests are organized with tags for flexible execution:

- `@smoke` - Quick smoke tests (5-10 minutes)
- `@regression` - Full regression suite (20-30 minutes)
- `@api` - API-only tests
- `@e2e` - End-to-end tests

Run specific tags:
```bash
# Smoke tests only
npx playwright test --grep @smoke

# Regression tests only
npx playwright test --grep @regression
```

---

## 📊 Reporting & Observability

### Report Generation

After test execution, reports are automatically generated:

```bash
# View HTML report
npm run report

# Reports location
- reports/
  ├── screenshots/        # Failure screenshots
  ├── videos/            # Test recordings
  ├── results.json       # Detailed metrics
  └── junit-results.xml  # CI/CD compatible format
```

### Report Contents

1. **HTML Report** (`playwright-report/index.html`)
   - Test execution summary
   - Detailed test results
   - Screenshots on failure
   - Video recordings

2. **JSON Report** (`reports/results.json`)
   - Complete test metrics
   - Timing information
   - Error details

3. **JUnit XML** (`reports/junit-results.xml`)
   - CI/CD system compatible
   - Integration with Jenkins, GitLab, etc.

### Screenshot Strategy

Screenshots are captured:
- ✅ On test failure (automatic)
- ✅ On successful critical operations (manual)
- ✅ During key workflow steps

Location: `reports/screenshots/`

---

## 🔄 CI/CD Integration

### GitHub Actions Pipeline

The pipeline is triggered on:
- Push to `main` or `develop` branches
- Pull requests
- Daily schedule (2 AM UTC)

### Pipeline Stages

1. **Setup** - Install dependencies and browsers
2. **Lint & Type Check** - Code quality checks
3. **E2E Tests** - Parallel browser testing (Chromium, Firefox)
4. **API Tests** - API endpoint validation
5. **Performance Tests** - K6 load testing
6. **Test Reports** - Consolidated reporting
7. **Publish Artifacts** - Store results for review
8. **Notify** - Execution status notification

### Artifacts Published

- Test reports (30 days)
- Screenshots and videos (30 days)
- Performance metrics (30 days)
- Release artifacts (90 days)

### Configuration

Edit `.github/workflows/automation-tests.yml` to:
- Adjust execution schedule
- Change parallelization settings
- Modify retention policies
- Add notifications (Slack, Teams, etc.)

---

## 🔧 Test Data Management

### Test Data Strategy

1. **Isolation**
   - Each test creates unique test data
   - Uses timestamp-based naming: `automation-{timestamp}@example.com`

2. **Cleanup**
   - Tests should clean up after execution
   - Implement `afterEach` hooks for deletion

3. **Fixtures**
   - Use Playwright fixtures for shared setup
   - Centralized in configuration files

### Example: Creating Test Data
```typescript
const testEmail = `automation-${Date.now()}@orangehrm.com`;
await employeePage.fillEmployeeDetails('Test', 'User', testEmail);
```

---

## 🛡️ Test Stability & Reliability

### Flaky Test Detection

Identify flaky tests by:

1. **Monitor retry rates** in CI logs
2. **Check screenshot history** for intermittent failures
3. **Analyze timing variations** in test reports
4. **Track environment-specific issues**

### Flaky Test Mitigation Strategy

| Issue | Root Cause | Solution |
|-------|-----------|----------|
| **Timing Issues** | Hard-coded waits | ✅ Use smart waits (network idle, element visibility) |
| **Race Conditions** | Async operations | ✅ Implement retry logic with exponential backoff |
| **Stale Elements** | DOM changes | ✅ Reload locators, use fresh element references |
| **Network Delays** | Slow servers | ✅ Increase timeouts, add network event handling |
| **Test Order Dependency** | Shared state | ✅ Ensure test isolation, use unique data per test |
| **Environment Variations** | Config differences | ✅ Use environment-based configuration |

### Implementation Examples

#### Smart Waits
```typescript
// ❌ BAD - Hard-coded wait
await page.waitForTimeout(2000);

// ✅ GOOD - Smart wait
await WaitHelper.waitForVisibility(locator);
await WaitHelper.smartWait(page);
```

#### Retry Logic
```typescript
// ✅ Automatic retry with exponential backoff
await RetryHelper.executeWithRetry(
  async () => {
    await someFlakeyOperation();
  },
  3,        // max retries
  1000,     // delay
  'Operation name'
);
```

#### Screenshot on Failure
```typescript
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== 'passed') {
    await ScreenshotHelper.captureScreenshotOnFailure(page, testInfo.title);
  }
});
```

---

## 📈 Performance Testing (K6)

### K6 Tests Included

1. **Login Performance** (`k6/login-performance.js`)
   - Tests login endpoint under load
   - Ramps from 5 to 10 VUs
   - Measures response times and success rate

2. **Employee API Performance** (`k6/employee-api-performance.js`)
   - Tests employee CRUD operations
   - Simulates realistic user patterns
   - Tracks multiple operation types

### Performance Thresholds

```javascript
thresholds: {
  'login_duration': ['p(95)<500', 'p(99)<1000'],
  'success_rate': ['rate>0.95'],
}
```

**Threshold Interpretation:**
- `p(95)<500`: 95th percentile response time < 500ms
- `p(99)<1000`: 99th percentile response time < 1000ms
- `rate>0.95`: Success rate > 95%

### Running Performance Tests

```bash
# Run all performance tests
npm run performance

# Run specific test
k6 run k6/login-performance.js

# With custom VUs and duration
k6 run -u 20 -d 60s k6/login-performance.js
```

### Performance Reporting

Results are saved as:
- `k6-report-login.json`
- `k6-report-employee.json`

Parse results:
```bash
cat k6-report-login.json | jq '.metrics'
```

---

## 🔐 Security & Best Practices

### Sensitive Data Handling

1. **Never commit credentials**
   ```bash
   # ✅ Use environment variables
   TEST_USERNAME=${ADMIN_USER}
   TEST_PASSWORD=${ADMIN_PASSWORD}
   ```

2. **Secure CI/CD secrets**
   - Store in GitHub Secrets
   - Use OIDC for cloud authentication

3. **Safe logging**
   - Never log passwords or tokens
   - Mask sensitive data in reports

### Test Best Practices

✅ **DO:**
- Use unique identifiers for test data
- Implement proper wait mechanisms
- Clean up test data after execution
- Fail fast on critical errors
- Use descriptive test names

❌ **DON'T:**
- Hardcode credentials
- Use sleep() for waiting
- Depend on test execution order
- Mix concerns (UI + API in one test)
- Skip cleanup in finally blocks

---

## 🐛 Troubleshooting

### Common Issues

#### Issue: "Timeout waiting for element"
```
Solution:
1. Check if element locator is correct
2. Increase timeout: WaitHelper.waitForVisibility(locator, 15000)
3. Verify page load completed: await page.waitForLoadState('networkidle')
```

#### Issue: "Tests pass locally but fail in CI"
```
Solution:
1. Check environment configuration (.env)
2. Run tests in headless mode locally
3. Check network/proxy settings in CI
4. Compare Chromium versions
```

#### Issue: "Flaky test on specific step"
```
Solution:
1. Add screenshot before failing step
2. Increase retry count for that operation
3. Review timing logs in HTML report
4. Consider network conditions
```

#### Issue: "K6 tests timing out"
```
Solution:
1. Check server availability
2. Reduce VU count or duration
3. Verify API endpoints are accessible
4. Check authentication tokens
```

---

## 📚 Test Coverage

### Employee Lifecycle Coverage

| Operation | E2E | API | Performance |
|-----------|-----|-----|-------------|
| **Authentication** | ✅ | ✅ | ✅ |
| **Employee List** | ✅ | ✅ | ✅ |
| **Employee Create** | ✅ | ✅ | ✅ |
| **Employee Read** | ✅ | ✅ | ✅ |
| **Employee Update** | ✅ | ✅ | ✅ |
| **Employee Delete** | ✅ | ✅ | ❌ |
| **Search/Filter** | ✅ | ✅ | ❌ |
| **Role Validation** | ✅ | ✅ | ❌ |

---

## 🔄 Maintenance & Updates

### Regular Maintenance

1. **Weekly**
   - Review test results
   - Check for new flaky tests
   - Monitor performance metrics

2. **Monthly**
   - Update dependencies: `npm update`
   - Review and optimize waits
   - Analyze CI/CD metrics

3. **Quarterly**
   - Major dependency updates
   - Review test architecture
   - Refactor duplicate code

### Updating Locators

When OrangeHRM UI changes:

1. Update Page Object Model
2. Run tests to verify
3. Update locators and selectors
4. Commit changes with clear message

```bash
# Example commit message
git commit -m "refactor: update login page locators for new UI structure"
```

---

## 📖 Configuration Reference

### Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `BASE_URL` | https://opensource-demo.orangehrmlive.com | Application URL |
| `API_BASE_URL` | /api/v2 | API endpoint |
| `TEST_USERNAME` | Admin | Login username |
| `TEST_PASSWORD` | admin123 | Login password |
| `IMPLICIT_WAIT` | 5000 | Default wait (ms) |
| `EXPLICIT_WAIT` | 10000 | Explicit wait (ms) |
| `MAX_RETRIES` | 2 | Retry attempts |
| `K6_VUS` | 10 | Virtual users |
| `K6_THRESHOLD_P95` | 500 | 95th percentile (ms) |

### Playwright Configuration

Edit `playwright.config.ts`:

```typescript
// Adjust worker count for parallelization
workers: process.env.CI ? 1 : 4,

// Change retry behavior
retries: process.env.CI ? 2 : 0,

// Modify timeouts
timeout: 30 * 1000,
```

---

## 🎓 Learning Resources

### Playwright Documentation
- https://playwright.dev/docs/intro
- https://playwright.dev/docs/pom
- https://playwright.dev/docs/test-retries

### K6 Documentation
- https://k6.io/docs/
- https://k6.io/docs/results-output/
- https://k6.io/docs/using-k6/thresholds/

### OrangeHRM API
- https://documenter.getpostman.com/view/897...
- Employee API endpoints documentation

---

## 📝 Submission Checklist

Before submitting, verify:

- ✅ All tests pass locally
- ✅ GitHub Actions pipeline passes
- ✅ CI artifacts contain reports
- ✅ Performance tests run successfully
- ✅ README is complete and accurate
- ✅ `.env.example` is provided
- ✅ No hardcoded credentials in code
- ✅ Screenshots captured on failures
- ✅ Proper tag organization (@smoke, @regression)
- ✅ Repository is accessible to reviewers

---

## 📞 Support & Contribution

### Getting Help

1. Check GitHub Actions logs for failures
2. Review test report screenshots
3. Check console output for error details
4. Verify environment configuration

### Contributing

1. Create feature branch
2. Follow existing code patterns
3. Add tests for new functionality
4. Update documentation
5. Submit pull request

---

## 📄 License

This project is provided as-is for evaluation purposes.

---

**Last Updated**: 2024
**Framework Version**: 1.0.0
**Playwright Version**: 1.40.0+
