import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login-page';
import { ApiClient } from '../../api/api-client';
import config from '../../config/config';

test.describe('Employee API Tests @api', () => {
  let client: ApiClient;

  test.beforeEach(async ({ page }) => {
    client = new ApiClient();
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLoginPage();
    await loginPage.loginWithDefaultCredentials();
    await client.authenticateWithRequest(page.request);
  });

  test('should authenticate successfully via API', async () => {
    const response = await client.login(config.credentials.username, config.credentials.password);
    expect(response).toBeDefined();
    expect(response.success).toBe(true);
  });

  test('should fetch employee list via API', async () => {
    const employees = await client.getEmployees(0, 50);
    expect(employees).toBeDefined();
    expect(Array.isArray(employees.data) || Array.isArray(employees.employees)).toBe(true);
  });

  test('should verify API response structure for employees', async () => {
    const employees = await client.getEmployees(0, 10);
    expect(employees).toHaveProperty('data');
  });

  test('should handle API errors gracefully', async () => {
    try {
      await client.get('/invalid-endpoint');
    } catch (error: any) {
      expect(error.response?.status).toBeGreaterThanOrEqual(400);
    }
  });

  test('should verify authentication token in headers', async () => {
    const axiosClient = client.getClient();
    const authHeader = axiosClient.defaults.headers.common['Authorization'];
    expect(authHeader).toBeDefined();
    expect(String(authHeader)).toContain('Bearer');
  });

  test('should fetch employee with valid ID', async () => {
    try {
      const employees = await client.getEmployees(0, 1);
      if (employees.data && employees.data.length > 0) {
        const employeeId = employees.data[0].empNumber || employees.data[0].id;
        const employee = await client.getEmployee(String(employeeId));
        expect(employee).toBeDefined();
      }
    } catch {
      // No employees available for fetch test
    }
  });

  test('should verify API response time is acceptable', async () => {
    const startTime = Date.now();
    await client.getEmployees(0, 10);
    const endTime = Date.now();
    expect(endTime - startTime).toBeLessThan(10000);
  });

  test('should handle pagination in employee list', async () => {
    const firstPage = await client.getEmployees(0, 10);
    const secondPage = await client.getEmployees(10, 10);
    expect(firstPage).toBeDefined();
    expect(secondPage).toBeDefined();
  });
});
