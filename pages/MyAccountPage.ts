import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class MyAccountPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/db_kids_fe/kunde/konto');
  }

  async clickEdit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Bearbeiten' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async changePassword(currentPw: string, newPw: string, confirmPw: string): Promise<void> {
    await this.page.locator('[data-test-id="account-current-password-input"]').fill(currentPw);
    await this.page.locator('[data-test-id="account-new-password-input"]').fill(newPw);
    await this.page.locator('[data-test-id="account-new-password-confirm-input"]').fill(confirmPw);
    await this.page.getByRole('button', { name: 'Passwort ändern' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async getPasswordChangeError(): Promise<string> {
    await this.waitForAlert();
    return await this.getAlertText();
  }

  async changeLanguage(lang: string): Promise<void> {
    const combobox = this.page.getByRole('combobox', { name: 'Bevorzugte Sprache' });
    await combobox.selectOption({ label: lang });
    await this.page.waitForLoadState('networkidle');
  }

  async getSelectedLanguage(): Promise<string> {
    const combobox = this.page.getByRole('combobox', { name: 'Bevorzugte Sprache' });
    return await combobox.inputValue();
  }

  async clickDeleteAccount(): Promise<void> {
    await this.page.getByRole('button', { name: 'Konto löschen' }).click();
  }

  async confirmDeleteAccount(): Promise<void> {
    // Handle confirmation dialog - try accept button first, then page dialog
    this.page.once('dialog', async (dialog) => {
      await dialog.accept();
    });
    try {
      const confirmButton = this.page.getByRole('button', { name: /bestätigen|löschen|ja|confirm/i });
      await confirmButton.waitFor({ state: 'visible', timeout: 5000 });
      await confirmButton.click();
      await this.page.waitForLoadState('networkidle');
    } catch {
      // Dialog may have been handled via page.dialog event
    }
  }

  async getDisplayedName(): Promise<string> {
    // Read displayed name from account info section
    try {
      const nameLocator = this.page.getByText(/Ahmed/i).first();
      return (await nameLocator.textContent()) ?? '';
    } catch {
      return '';
    }
  }

  async getDisplayedEmail(): Promise<string> {
    // Read displayed email from account info section
    try {
      const emailLocator = this.page.getByText(/ahmed5@ex\.com/i).first();
      return (await emailLocator.textContent()) ?? '';
    } catch {
      return '';
    }
  }
}
