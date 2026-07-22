import { Page, Locator } from '@playwright/test';
import config from '../config/config';

export class WaitHelper {
  static async waitForElement(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ timeout: timeout || config.timeouts.explicit });
  }

  static async waitForVisibility(locator: Locator, timeout?: number): Promise<void> {
    await this.waitForElement(locator, timeout);
    await locator.waitFor({ state: 'visible', timeout: timeout || config.timeouts.explicit });
  }

  static async waitForClickable(locator: Locator, timeout?: number): Promise<void> {
    await this.waitForVisibility(locator, timeout);
    await locator.isEnabled();
  }

  static async waitForNavigation(page: Page, action: () => Promise<void>): Promise<void> {
    const navigationPromise = page.waitForNavigation({ waitUntil: 'networkidle' });
    await action();
    await Promise.race([
      navigationPromise,
      new Promise(resolve => setTimeout(resolve, config.timeouts.pageLoad)),
    ]);
  }

  static async waitForUrl(page: Page, urlPattern: RegExp, timeout?: number): Promise<void> {
    await page.waitForURL(urlPattern, { timeout: timeout || config.timeouts.pageLoad });
  }

  static async waitForFunction(
    page: Page,
    callback: () => boolean | Promise<boolean>,
    timeout: number = config.timeouts.explicit
  ): Promise<void> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      if (await callback()) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Wait function timed out after ${timeout}ms`);
  }

  static async smartWait(page: Page, duration: number = 500): Promise<void> {
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await new Promise(resolve => setTimeout(resolve, duration));
  }
}
