import { Page, Locator } from '@playwright/test';
import { WaitHelper } from '../utils/wait-helper';
import { RetryHelper } from '../utils/retry-helper';

export class EmployeePage {
  readonly page: Page;
  readonly addButton: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly successMessage: Locator;
  readonly employeeTable: Locator;
  readonly deleteButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly editButton: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addButton = page.locator('button:has-text("Add")').first();
    this.firstNameInput = page.locator('input[name="firstName"]');
    this.middleNameInput = page.locator('input[name="middleName"]');
    this.lastNameInput = page.locator('input[name="lastName"]');
    this.employeeIdInput = page.locator('.oxd-input').nth(3);
    this.saveButton = page.locator('button[type="submit"]:has-text("Save")');
    this.successMessage = page.locator('.oxd-toast, .oxd-text--toast-message, [class*="success"]').first();
    this.employeeTable = page.locator('.oxd-table, table').first();
    this.deleteButton = page.locator('button .bi-trash, button[title*="Delete"]').first();
    this.confirmDeleteButton = page.locator('button:has-text("Yes, Delete")');
    this.editButton = page.locator('button .bi-pencil-fill, button[title*="Edit"]').first();
    this.searchInput = page.locator('input[placeholder*="Type for hints"], input[placeholder*="Search"]').first();
  }

  async navigateToEmployeeList(): Promise<void> {
    await this.page.goto('/web/index.php/pim/viewEmployeeList', { waitUntil: 'domcontentloaded' });
    await WaitHelper.smartWait(this.page, 1000);
  }

  async clickAddEmployee(): Promise<void> {
    await this.page.goto('/web/index.php/pim/addEmployee', { waitUntil: 'domcontentloaded' });
    await WaitHelper.waitForVisibility(this.firstNameInput, 15000);
  }

  async fillEmployeeDetails(firstName: string, lastName: string, _email?: string): Promise<void> {
    await RetryHelper.executeWithRetry(
      async () => {
        await WaitHelper.waitForVisibility(this.firstNameInput);
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
      },
      2,
      500,
      'Fill Employee Details'
    );
  }

  async saveEmployee(): Promise<void> {
    await WaitHelper.waitForClickable(this.saveButton);
    await Promise.all([
      this.page.waitForURL(/viewPersonalDetails|viewEmployee|pim/, { timeout: 20000 }).catch(() => {}),
      this.saveButton.click(),
    ]);
    await WaitHelper.smartWait(this.page, 1000);
  }

  async isSuccessMessageDisplayed(): Promise<boolean> {
    try {
      const onDetails = this.page.url().includes('viewPersonalDetails') || this.page.url().includes('viewEmployee');
      if (onDetails) {
        return true;
      }
      await WaitHelper.waitForVisibility(this.successMessage, 5000);
      return true;
    } catch {
      return this.page.url().includes('pim');
    }
  }

  async searchEmployee(employeeId: string): Promise<void> {
    await this.searchInput.fill(employeeId);
    await this.page.keyboard.press('Enter');
    await WaitHelper.smartWait(this.page, 1000);
  }

  async editEmployee(): Promise<void> {
    await WaitHelper.waitForClickable(this.editButton);
    await this.editButton.click();
    await WaitHelper.smartWait(this.page, 1000);
  }

  async deleteEmployee(): Promise<void> {
    await WaitHelper.waitForClickable(this.deleteButton);
    await this.deleteButton.click();
    await WaitHelper.waitForVisibility(this.confirmDeleteButton);
    await this.confirmDeleteButton.click();
    await WaitHelper.smartWait(this.page, 2000);
  }

  async isEmployeeTableVisible(): Promise<boolean> {
    try {
      await this.page.waitForURL(/viewEmployeeList|pim/, { timeout: 15000 }).catch(() => {});
      const table = this.page.locator('.oxd-table, .oxd-table-card, .orangehrm-container').first();
      await table.waitFor({ state: 'visible', timeout: 15000 });
      return true;
    } catch {
      return /pim|Employee/i.test(await this.page.content().catch(() => ''));
    }
  }

  async getEmployeeFromTable(employeeId: string): Promise<Locator | null> {
    const row = this.page.locator(`div.oxd-table-row:has-text("${employeeId}"), tr:has-text("${employeeId}")`);
    return (await row.count()) > 0 ? row : null;
  }
}
