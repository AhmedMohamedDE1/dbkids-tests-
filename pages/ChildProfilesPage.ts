import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ChildData {
  firstname: string;
  lastname: string;
  birthdate: string;
}

export class ChildProfilesPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/db_kids_fe/kunde/kinder');
  }

  async clickAddChild(): Promise<void> {
    // Use first button (header button) — page has two with same label
    await this.page.locator('[data-test-id="child-add-button"]').first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async fillChildForm(data: ChildData): Promise<void> {
    if (data.firstname) {
      const firstnameField = this.page.getByRole('textbox', { name: /Vorname/i });
      await firstnameField.clear();
      await firstnameField.fill(data.firstname);
    }

    if (data.lastname) {
      const lastnameField = this.page.getByRole('textbox', { name: /Nachname/i });
      await lastnameField.clear();
      await lastnameField.fill(data.lastname);
    }

    if (data.birthdate) {
      // Try multiple selectors for birthdate
      try {
        const birthdateField = this.page.getByRole('textbox', { name: /Geburtsdatum/i });
        await birthdateField.clear();
        await birthdateField.fill(data.birthdate);
      } catch {
        const birthdateInput = this.page.locator('input[type="date"], input[placeholder*="Datum"], input[name*="birth"]').first();
        await birthdateInput.clear();
        await birthdateInput.fill(data.birthdate);
      }
    }
  }

  async submitChildForm(): Promise<void> {
    await this.page.locator('[data-test-id="child-form-submit-button"]').click();
    await this.page.waitForLoadState('networkidle');
  }

  async isEmptyStateVisible(): Promise<boolean> {
    try {
      const emptyText = this.page.getByText('Sie haben noch keine Kinderprofile angelegt.');
      await emptyText.waitFor({ state: 'visible', timeout: 8000 });
      return true;
    } catch {
      return false;
    }
  }

  async getChildCount(): Promise<number> {
    try {
      const childCards = this.page.locator('[data-test-id*="child"], [class*="child-card"], [class*="kind"], li[role="listitem"]');
      return await childCards.count();
    } catch {
      return 0;
    }
  }

  async editChild(index: number): Promise<void> {
    const editButtons = this.page.getByRole('button', { name: /Bearbeiten/i });
    await editButtons.nth(index).click();
    await this.page.waitForLoadState('networkidle');
  }

  async deleteChild(index: number): Promise<void> {
    const deleteButtons = this.page.getByRole('button', { name: /Löschen|Entfernen/i });
    await deleteButtons.nth(index).click();
    // Handle confirmation if present
    try {
      const confirmBtn = this.page.getByRole('button', { name: /Bestätigen|Ja|Löschen/i }).last();
      await confirmBtn.waitFor({ state: 'visible', timeout: 3000 });
      await confirmBtn.click();
      await this.page.waitForLoadState('networkidle');
    } catch {
      // No confirmation dialog
    }
  }

  async hasValidationError(): Promise<boolean> {
    try {
      await this.waitForAlert();
      return true;
    } catch {
      // Check for inline validation messages
      const errorMsg = this.page.locator('[class*="error"], [class*="invalid"], [aria-invalid="true"]');
      return (await errorMsg.count()) > 0;
    }
  }
}
