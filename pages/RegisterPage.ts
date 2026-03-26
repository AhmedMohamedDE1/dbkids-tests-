import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegisterData {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  address?: string;
  password: string;
  confirmPassword: string;
}

export class RegisterPage extends BasePage {
  private readonly firstnameInput = '[data-test-id="registration-firstname-input"]';
  private readonly lastnameInput = '[data-test-id="registration-lastname-input"]';
  private readonly emailInput = '[data-test-id="registration-email-input"]';
  private readonly phoneInput = '[data-test-id="registration-phone-input"]';
  private readonly passwordInput = '[data-test-id="registration-password-input"]';
  private readonly passwordConfirmInput = '[data-test-id="registration-password-confirm-input"]';
  private readonly termsCheckbox = '[data-test-id="registration-terms-checkbox"]';
  private readonly privacyCheckbox = '[data-test-id="registration-privacy-checkbox"]';
  private readonly submitButton = '[data-test-id="registration-submit-button"]';

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/db_kids_fe/kunde/registrieren');
  }

  async fillFirstname(name: string): Promise<void> {
    await this.page.locator(this.firstnameInput).fill(name);
  }

  async fillLastname(name: string): Promise<void> {
    await this.page.locator(this.lastnameInput).fill(name);
  }

  async fillEmail(email: string): Promise<void> {
    await this.page.locator(this.emailInput).fill(email);
  }

  async fillPhone(phone: string): Promise<void> {
    await this.page.locator(this.phoneInput).fill(phone);
  }

  async fillAddress(address: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Adresse (optional)' }).fill(address);
  }

  async fillPassword(password: string): Promise<void> {
    await this.page.locator(this.passwordInput).fill(password);
  }

  async fillPasswordConfirm(password: string): Promise<void> {
    await this.page.locator(this.passwordConfirmInput).fill(password);
  }

  async checkTerms(): Promise<void> {
    const checkbox = this.page.locator(this.termsCheckbox);
    if (!(await checkbox.isChecked())) await checkbox.click();
  }

  async checkPrivacy(): Promise<void> {
    const checkbox = this.page.locator(this.privacyCheckbox);
    if (!(await checkbox.isChecked())) await checkbox.click();
  }

  async submit(): Promise<void> {
    await this.page.locator(this.submitButton).click();
    await this.page.waitForLoadState('networkidle');
  }

  async register(data: RegisterData): Promise<void> {
    await this.goto();
    if (data.firstname) await this.fillFirstname(data.firstname);
    if (data.lastname) await this.fillLastname(data.lastname);
    if (data.email) await this.fillEmail(data.email);
    if (data.phone) await this.fillPhone(data.phone);
    if (data.address) await this.fillAddress(data.address);
    if (data.password) await this.fillPassword(data.password);
    if (data.confirmPassword) await this.fillPasswordConfirm(data.confirmPassword);
    await this.checkTerms();
    await this.checkPrivacy();
    await this.submit();
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForAlert();
    return await this.getAlertText();
  }

  async isSuccessful(): Promise<boolean> {
    return !this.page.url().includes('/registrieren');
  }

  async clickLoginLink(): Promise<void> {
    await this.page.getByRole('link', { name: /anmelden/i }).click();
    await this.page.waitForLoadState('networkidle');
  }
}
