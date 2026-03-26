import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly emailInput = '[data-test-id="login-email-input"] input';
  private readonly passwordInput = '[data-test-id="login-password-input"] input';
  private readonly submitButton = '[data-test-id="login-submit-button"]';

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/db_kids_fe/kunde/anmelden');
  }

  async fillEmail(email: string): Promise<void> {
    await this.page.locator(this.emailInput).fill(email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.page.locator(this.passwordInput).fill(password);
  }

  async submit(): Promise<void> {
    const btn = this.page.locator(this.submitButton);
    const isDisabled = await btn.isDisabled();
    if (!isDisabled) {
      await btn.click();
      // Wait for either redirect or error alert
      await Promise.race([
        this.page.waitForURL('**/verbindungen/suche', { timeout: 10000 }),
        this.page.waitForSelector('[role="alert"]', { timeout: 10000 }),
      ]).catch(() => {});
    }
    // If button is disabled (empty fields), stay on page — negative test handles this
  }

  async login(email: string, password: string): Promise<void> {
    await this.goto();
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.submit();
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForAlert();
    return await this.getAlertText();
  }

  async isLoggedIn(): Promise<boolean> {
    const url = this.page.url();
    return !url.includes('/anmelden');
  }

  async clickRegisterLink(): Promise<void> {
    await this.page.getByRole('link', { name: /registrieren/i }).click();
    await this.page.waitForLoadState('networkidle');
  }
}
