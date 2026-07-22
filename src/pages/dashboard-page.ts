import { Page, Locator } from '@playwright/test';
import { WaitHelper } from '../utils/wait-helper';

export class DashboardPage {
  readonly page: Page;
  readonly dashboardTitle: Locator;
  readonly userDropdown: Locator;
  readonly logoutButton: Locator;
  readonly adminMenu: Locator;
  readonly pimMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dashboardTitle = page.locator('.oxd-topbar-header-breadcrumb, h6:has-text("Dashboard")').first();
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutButton = page.locator('a:has-text("Logout")');
    this.adminMenu = page.locator('span:has-text("Admin")').first();
    this.pimMenu = page.locator('span:has-text("PIM")').first();
  }

  async isDashboardDisplayed(): Promise<boolean> {
    try {
      await this.page.waitForURL(/dashboard/, { timeout: 10000 });
      await WaitHelper.waitForVisibility(this.dashboardTitle, 10000);
      return true;
    } catch {
      return this.page.url().includes('/dashboard');
    }
  }

  async navigateToAdmin(): Promise<void> {
    await this.adminMenu.click();
    await WaitHelper.smartWait(this.page, 500);
  }

  async navigateToPIM(): Promise<void> {
    await this.pimMenu.click();
    await WaitHelper.smartWait(this.page, 500);
  }

  async logout(): Promise<void> {
    if (this.page.url().includes('auth/login')) {
      return;
    }
    await this.userDropdown.click({ timeout: 5000 });
    await WaitHelper.waitForVisibility(this.logoutButton, 5000);
    await this.logoutButton.click({ noWaitAfter: true });
    await this.page.waitForURL(/auth\/login/, { timeout: 10000 }).catch(() => {});
  }

  async waitForDashboardToLoad(): Promise<void> {
    await this.page.waitForURL(/dashboard|pim|admin/, { timeout: 15000 }).catch(() => {});
    await WaitHelper.smartWait(this.page, 500);
  }
}
