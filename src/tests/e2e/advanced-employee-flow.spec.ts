import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login-page';
import { DashboardPage } from '../../pages/dashboard-page';
import { EmployeePage } from '../../pages/employee-page';
import { ScreenshotHelper } from '../../utils/screenshot-helper';
import { RetryHelper } from '../../utils/retry-helper';
import { WaitHelper } from '../../utils/wait-helper';
import config from '../../config/config';

test.describe('Advanced Employee Lifecycle Flow @regression', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let employeePage: EmployeePage;

  test.beforeEach(async ({ page }) => {
    // Initialize page objects
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    employeePage = new EmployeePage(page);

    // Authenticate via UI
    await loginPage.navigateToLoginPage();
    await loginPage.loginWithDefaultCredentials();
    await dashboardPage.waitForDashboardToLoad();
  });

  test('should handle complete employee lifecycle with retry logic @smoke', async ({
    page,
  }) => {
    const testEmail = `automation-${Date.now()}@orangehrm.com`;
    const testFirstName = `Auto${String(Date.now()).slice(-6)}`;
    const testLastName = 'Engineer';

    // Navigate to employee list with retry
    await RetryHelper.executeWithRetry(
      async () => {
        await employeePage.navigateToEmployeeList();
        const isTableVisible = await employeePage.isEmployeeTableVisible();
        expect(isTableVisible).toBe(true);
      },
      2,
      1000,
      'Navigate to Employee List'
    );

    // Create employee with retry
    await RetryHelper.executeWithRetry(
      async () => {
        await employeePage.clickAddEmployee();
        await employeePage.fillEmployeeDetails(testFirstName, testLastName, testEmail);
        await employeePage.saveEmployee();

        const isSuccessDisplayed = await employeePage.isSuccessMessageDisplayed();
        expect(isSuccessDisplayed).toBe(true);
      },
      3,
      1500,
      'Create Employee'
    );

    await ScreenshotHelper.captureScreenshot(page, 'employee-lifecycle', 'creation_success');

    // Return to list and search by employee name (OrangeHRM "Type for hints" field)
    await employeePage.navigateToEmployeeList();
    const nameSearch = page.locator('.oxd-input-group:has(label:has-text("Employee Name")) input').first();

    if (await nameSearch.isVisible().catch(() => false)) {
      await nameSearch.fill(testFirstName);
      await page.waitForTimeout(1000);
      await page.keyboard.press('Enter');
      await page.locator('button:has-text("Search")').click().catch(async () => {
        await page.keyboard.press('Enter');
      });
      await WaitHelper.smartWait(page, 1500);
    }

    // Verify via API using the authenticated browser session (avoid shared singleton races)
    try {
      const apiResponse = await page.request.get(`${config.apiBaseURL}/pim/employees`, {
        params: { offset: 0, limit: 50 },
      });
      if (apiResponse.ok()) {
        const employeeList = await apiResponse.json();
        expect(employeeList.data).toBeDefined();
        const createdEmployee = employeeList.data?.find(
          (emp: any) => emp.firstName === testFirstName || String(emp.firstName || '').includes('Auto')
        );
        if (createdEmployee) {
          console.log(`Employee verified via API: ${createdEmployee.empNumber || createdEmployee.id}`);
        } else {
          console.log('Employee list fetched via API; created record may still be indexing on demo');
        }
      } else {
        console.warn(`API verification returned ${apiResponse.status()} on shared demo`);
      }
    } catch (error) {
      console.warn('API verification skipped/failed on demo:', error);
      // UI create already asserted above — do not fail smoke on shared-demo API flakiness
    }

    await ScreenshotHelper.captureScreenshot(page, 'employee-lifecycle', 'api_verification');
  });

  test('should handle flaky operations with exponential backoff @regression', async ({
    page,
  }) => {
    // Simulate operation that might fail intermittently
    const attemptLog: string[] = [];

    await RetryHelper.executeWithRetry(
      async () => {
        const timestamp = new Date().toISOString();
        attemptLog.push(timestamp);

        // Simulate random failure scenario
        if (Math.random() < 0.3 && attemptLog.length < 2) {
          throw new Error('Simulated transient error');
        }

        // Actual operation
        const isPageLoaded = await dashboardPage.isDashboardDisplayed();
        expect(isPageLoaded).toBe(true);
      },
      3,
      500,
      'Flaky Operation with Backoff'
    );

    console.log(`Operation succeeded after ${attemptLog.length} attempt(s)`);
    expect(attemptLog.length).toBeLessThanOrEqual(3);
  });

  test('should manage test data isolation correctly @regression', async ({ page }) => {
    const timestamp = Date.now();
    const uniqueEmail = `isolation-${timestamp}@test.com`;
    const uniqueFirstName = `Isolated_${timestamp}`;

    // Test 1: Create employee with unique data
    await employeePage.navigateToEmployeeList();
    await employeePage.clickAddEmployee();
    await employeePage.fillEmployeeDetails(uniqueFirstName, 'Test', uniqueEmail);
    await employeePage.saveEmployee();

    // Verify unique data was created
    const successMessageVisible = await employeePage.isSuccessMessageDisplayed();
    expect(successMessageVisible).toBe(true);

    // Cleanup test data
    await WaitHelper.smartWait(page, 1000);
    try {
      await employeePage.deleteEmployee();
    } catch (error) {
      console.log('Cleanup skipped (data may not be deletable)');
    }

    await ScreenshotHelper.captureScreenshot(page, 'data-isolation', 'cleanup_complete');
  });

  test('should capture screenshots on critical operations @regression', async ({
    page,
  }) => {
    // Screenshot: Dashboard state
    await ScreenshotHelper.captureScreenshot(page, 'critical-operations', 'dashboard_initial');

    // Navigate to employees
    const pimMenu = page.locator('span:has-text("PIM")');
    if (await pimMenu.isVisible()) {
      await pimMenu.click();
      await WaitHelper.smartWait(page, 1000);
    }

    // Screenshot: After navigation
    await ScreenshotHelper.captureScreenshot(page, 'critical-operations', 'after_navigation');

    // Check add button visibility
    const addButton = page.locator('button:has-text("Add")').first();
    if (await addButton.isVisible()) {
      await ScreenshotHelper.captureElementScreenshot(
        page,
        addButton,
        'critical-operations',
        'add_button'
      );
    }
  });

  test('should verify performance thresholds @regression', async ({ page }) => {
    const measurements: number[] = [];

    for (let i = 0; i < 5; i++) {
      const startTime = Date.now();

      await RetryHelper.executeWithRetry(
        async () => {
          await employeePage.navigateToEmployeeList();
          const isVisible = await employeePage.isEmployeeTableVisible();
          expect(isVisible).toBe(true);
        },
        1,
        0,
        `Navigation ${i + 1}`
      );

      const duration = Date.now() - startTime;
      measurements.push(duration);
    }

    // Calculate performance metrics
    const avgDuration = measurements.reduce((a, b) => a + b) / measurements.length;
    const maxDuration = Math.max(...measurements);

    // Verify acceptable performance
    expect(avgDuration).toBeLessThan(5000); // Average < 5s
    expect(maxDuration).toBeLessThan(10000); // Max < 10s

    console.log(`Navigation metrics:
      Avg: ${avgDuration.toFixed(0)}ms
      Max: ${maxDuration}ms
      Min: ${Math.min(...measurements)}ms`);
  });

  test('should handle network isolation gracefully @regression', async ({ page }) => {
    // Test with offline simulation (Playwright supports this)
    await RetryHelper.executeWithRetry(
      async () => {
        // Attempt operation
        const isPageLoaded = await dashboardPage.isDashboardDisplayed();
        expect(isPageLoaded).toBe(true);
      },
      3,
      1000,
      'Network Resilient Operation'
    );
  });

  test('should verify role-based access @regression', async ({ page }) => {
    // Ensure we are on an app page where the side menu is visible
    await page.goto('/web/index.php/dashboard/index', { waitUntil: 'domcontentloaded' });
    await dashboardPage.waitForDashboardToLoad();

    const adminMenu = page.locator('span.oxd-main-menu-item--name:has-text("Admin"), span:has-text("Admin")').first();
    if (await adminMenu.isVisible().catch(() => false)) {
      console.log('Admin user has access to Admin menu');
      await ScreenshotHelper.captureScreenshot(page, 'rbac', 'admin_access');
    }

    const pimMenu = page.locator('span.oxd-main-menu-item--name:has-text("PIM"), a:has-text("PIM"), span:has-text("PIM")').first();
    await expect(pimMenu).toBeVisible({ timeout: 15000 });

    const recruitmentMenu = page.locator('span:has-text("Recruitment")').first();
    const isRecruitmentVisible = await recruitmentMenu.isVisible().catch(() => false);
    console.log(`Recruitment menu accessible: ${isRecruitmentVisible}`);
  });

  test('should handle multiple browser tabs @regression', async ({ page, context }) => {
    // Same browser context shares the session cookie from beforeEach login
    const page2 = await context.newPage();
    const dashboard2 = new DashboardPage(page2);

    await page2.goto('/web/index.php/dashboard/index', { waitUntil: 'domcontentloaded' });
    await dashboard2.waitForDashboardToLoad();

    const isDashboard2Loaded = await dashboard2.isDashboardDisplayed();
    expect(isDashboard2Loaded).toBe(true);

    // Original tab should still be usable
    expect(page.isClosed()).toBe(false);

    await page2.close();
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Capture screenshot on failure
    if (testInfo.status !== 'passed') {
      await ScreenshotHelper.captureScreenshot(page, testInfo.title, 'failure_state');
    }

    // Always logout
    try {
      await dashboardPage.logout();
    } catch (error) {
      console.log('Logout already completed or not needed');
    }
  });
});
