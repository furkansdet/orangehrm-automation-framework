import { Page, Locator } from '@playwright/test';
import { WaitHelper } from '../utils/wait-helper';
import config from '../config/config';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.oxd-alert-content-text').first();
  }

  async navigateToLoginPage(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login', { waitUntil: 'domcontentloaded' });
    await WaitHelper.waitForVisibility(this.usernameInput, 30000);
  }

  async login(username: string, password: string): Promise<void> {
    if (/dashboard|pim|admin/i.test(this.page.url())) {
      return;
    }

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click({ noWaitAfter: true });
    await this.page.waitForURL(/\/(dashboard|pim|admin)/, {
      timeout: config.timeouts.pageLoad,
    });
  }

  async loginWithDefaultCredentials(): Promise<void> {
    await this.login(config.credentials.username, config.credentials.password);
  }

  async loginWithInvalidCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click({ noWaitAfter: true });
    await WaitHelper.waitForVisibility(this.errorMessage, 15000);
  }

  async isLoginPageDisplayed(): Promise<boolean> {
    return await this.usernameInput.isVisible();
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || '';
  }

  async waitForLoginPageToLoad(): Promise<void> {
    await WaitHelper.waitForElement(this.usernameInput);
  }
}
