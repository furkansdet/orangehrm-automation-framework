import { Page, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

export class ScreenshotHelper {
  private static screenshotDir = path.join(process.cwd(), 'reports', 'screenshots');

  static async captureScreenshot(page: Page, testName: string, label: string = ''): Promise<string> {
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${testName}-${label}-${timestamp}.png`.replace(/\s+/g, '_');
    const filePath = path.join(this.screenshotDir, fileName);

    await page.screenshot({ path: filePath, fullPage: true });
    console.log(`Screenshot captured: ${filePath}`);
    return filePath;
  }

  static async captureScreenshotOnFailure(page: Page, testName: string): Promise<void> {
    try {
      await this.captureScreenshot(page, testName, 'failure');
    } catch (error) {
      console.error(`Failed to capture screenshot: ${error}`);
    }
  }

  static async captureElementScreenshot(
    page: Page,
    locator: any,
    testName: string,
    label: string = 'element'
  ): Promise<string> {
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${testName}-${label}-${timestamp}.png`.replace(/\s+/g, '_');
    const filePath = path.join(this.screenshotDir, fileName);

    await locator.screenshot({ path: filePath });
    console.log(`Element screenshot captured: ${filePath}`);
    return filePath;
  }

  static async captureComparison(
    page: Page,
    testName: string,
    label: string
  ): Promise<void> {
    const screenshotPath = `screenshots/${testName}-${label}.png`;
    await expect(page).toHaveScreenshot(screenshotPath, { maxDiffPixels: 100 });
  }

  static getScreenshotPath(testName: string, label: string): string {
    return path.join(this.screenshotDir, `${testName}-${label}.png`);
  }
}
