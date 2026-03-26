import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class MyBookingsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/db_kids_fe/kunde/buchungen');
  }

  async clickTab(tabName: string): Promise<void> {
    await this.page.getByRole('tab', { name: tabName }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async isEmptyStateVisible(): Promise<boolean> {
    try {
      const emptyHeading = this.page.getByRole('heading', { name: 'Keine Buchungen vorhanden' });
      await emptyHeading.waitFor({ state: 'visible', timeout: 8000 });
      return true;
    } catch {
      // Also try text-based check
      try {
        const emptyText = this.page.getByText('Keine Buchungen vorhanden');
        await emptyText.waitFor({ state: 'visible', timeout: 3000 });
        return true;
      } catch {
        return false;
      }
    }
  }

  async getBookingCount(): Promise<number> {
    try {
      const bookingItems = this.page.locator('[data-test-id*="booking"], [class*="booking-item"], [class*="buchung"], li[role="listitem"]');
      return await bookingItems.count();
    } catch {
      return 0;
    }
  }

  async clickBookingByIndex(index: number): Promise<void> {
    const bookingItems = this.page.locator('[data-test-id*="booking"], [class*="booking-item"], [class*="buchung"], li[role="listitem"]');
    await bookingItems.nth(index).click();
    await this.page.waitForLoadState('networkidle');
  }

  async cancelBooking(index: number): Promise<void> {
    const cancelButtons = this.page.getByRole('button', { name: /Stornieren|Stornierung|Abbrechen/i });
    await cancelButtons.nth(index).click();
    try {
      const confirmBtn = this.page.getByRole('button', { name: /Bestätigen|Ja|Stornieren/i }).last();
      await confirmBtn.waitFor({ state: 'visible', timeout: 3000 });
      await confirmBtn.click();
      await this.page.waitForLoadState('networkidle');
    } catch {
      // No confirmation dialog
    }
  }

  async isTabActive(tabName: string): Promise<boolean> {
    const tab = this.page.getByRole('tab', { name: tabName });
    const ariaSelected = await tab.getAttribute('aria-selected');
    const classAttr = await tab.getAttribute('class');
    return ariaSelected === 'true' || (classAttr !== null && classAttr.includes('active'));
  }

  async clickSearchConnection(): Promise<void> {
    await this.page.getByRole('button', { name: 'Verbindung suchen' }).click();
    await this.page.waitForLoadState('networkidle');
  }
}
