import { Page, Locator } from '@playwright/test';

export class BasePage {
  constructor(protected page: Page) {}

  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path);
    await this.page.waitForLoadState('networkidle');
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  async clickNavLink(name: string): Promise<void> {
    await this.page.getByRole('link', { name }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async logout(): Promise<void> {
    await this.page.getByRole('button', { name: 'Abmelden' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async waitForAlert(): Promise<void> {
    await this.page.locator('[role="alert"]').waitFor({ state: 'visible', timeout: 10000 });
  }

  async getAlertText(): Promise<string> {
    await this.waitForAlert();
    return (await this.page.locator('[role="alert"]').textContent()) ?? '';
  }
}
