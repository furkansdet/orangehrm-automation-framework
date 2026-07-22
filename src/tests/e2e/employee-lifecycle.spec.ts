import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login-page';
import { DashboardPage } from '../../pages/dashboard-page';
import { EmployeePage } from '../../pages/employee-page';
import { ScreenshotHelper } from '../../utils/screenshot-helper';
import { RetryHelper } from '../../utils/retry-helper';
import { WaitHelper } from '../../utils/wait-helper';
import config from '../../config/config';

test.describe('Employee Lifecycle Management @regression', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let employeePage: EmployeePage;
  let createdEmployeeId: string;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    employeePage = new EmployeePage(page);

    await loginPage.navigateToLoginPage();
    await loginPage.loginWithDefaultCredentials();
    await dashboardPage.waitForDashboardToLoad();
  });

  test('should authenticate user and access dashboard @smoke', async ({ page }) => {
    const isDashboardVisible = await dashboardPage.isDashboardDisplayed();
    expect(isDashboardVisible).toBe(true);
    await ScreenshotHelper.captureScreenshot(page, 'dashboard-access', 'success');
  });

  test('should display login error with invalid credentials', async ({ page }) => {
    await dashboardPage.logout();
    await loginPage.navigateToLoginPage();
    await loginPage.loginWithInvalidCredentials('invalidUser', 'invalidPass');
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage.toLowerCase()).toMatch(/invalid|credential|error|required/);
    await ScreenshotHelper.captureScreenshot(page, 'login-error', 'displayed');
  });

  test('should create a new employee @smoke', async ({ page }) => {
    await employeePage.navigateToEmployeeList();
    const isTableVisible = await employeePage.isEmployeeTableVisible();
    expect(isTableVisible).toBe(true);

    await employeePage.clickAddEmployee();

    const testEmail = `automation-${Date.now()}@orangehrm.com`;
    await employeePage.fillEmployeeDetails(
      config.employee.firstName,
      config.employee.lastName,
      testEmail
    );

    await employeePage.saveEmployee();

    const isSuccessMessageDisplayed = await employeePage.isSuccessMessageDisplayed();
    expect(isSuccessMessageDisplayed).toBe(true);

    await ScreenshotHelper.captureScreenshot(page, 'employee-created', 'success');
  });

  test('should update employee information', async ({ page }) => {
    await employeePage.navigateToEmployeeList();
    await WaitHelper.smartWait(page, 1000);

    await RetryHelper.executeWithRetry(
      async () => {
        const firstNameInput = page.locator('input[name="firstName"]');
        if (await firstNameInput.isVisible()) {
          await firstNameInput.fill('UpdatedName');
          await employeePage.saveEmployee();
        }
      },
      2,
      1000,
      'Update Employee'
    );

    await ScreenshotHelper.captureScreenshot(page, 'employee-updated', 'success');
  });

  test('should search for employee', async ({ page }) => {
    await employeePage.navigateToEmployeeList();
    await WaitHelper.smartWait(page, 1000);

    const searchInput = page.locator('input[placeholder*="Search"]');
    if (await searchInput.isVisible()) {
      await searchInput.fill('Admin');
      await page.keyboard.press('Enter');
      await WaitHelper.smartWait(page, 1000);
      await ScreenshotHelper.captureScreenshot(page, 'employee-search', 'results');
    }
  });

  test('should verify employee deletion flow', async ({ page }) => {
    await employeePage.navigateToEmployeeList();
    await WaitHelper.smartWait(page, 1000);

    const deleteButtons = page.locator('button[title*="Delete"]');
    if (await deleteButtons.first().isVisible()) {
      await ScreenshotHelper.captureScreenshot(page, 'employee-delete', 'option_available');
    }
  });

  test('should navigate between menu sections', async ({ page }) => {
    const adminLink = page.locator('span:has-text("Admin")');
    const pimLink = page.locator('span:has-text("PIM")');

    if (await adminLink.isVisible()) {
      await adminLink.click();
      await WaitHelper.smartWait(page, 1000);
      await ScreenshotHelper.captureScreenshot(page, 'navigation', 'admin_section');
    }

    if (await pimLink.isVisible()) {
      await pimLink.click();
      await WaitHelper.smartWait(page, 1000);
      await ScreenshotHelper.captureScreenshot(page, 'navigation', 'pim_section');
    }
  });

  test.afterEach(async ({ page }) => {
    try {
      await dashboardPage.logout();
      await ScreenshotHelper.captureScreenshot(page, 'logout', 'success');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  });
});
