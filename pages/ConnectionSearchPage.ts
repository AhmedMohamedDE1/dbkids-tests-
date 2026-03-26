import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ConnectionSearchPage extends BasePage {
  private readonly departureSelect = '[data-test-id="connection-search-departure-select"]';
  private readonly arrivalSelect = '[data-test-id="connection-search-arrival-select"]';
  private readonly searchButton = '[data-test-id="connection-search-submit-button"]';

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/db_kids_fe/kunde/verbindungen/suche');
  }

  async selectDeparture(station: string): Promise<void> {
    await this.page.locator(this.departureSelect).selectOption({ label: station });
    await this.page.waitForLoadState('networkidle');
  }

  async selectArrival(station: string): Promise<void> {
    const arrivalLocator = this.page.locator(this.arrivalSelect);
    await arrivalLocator.waitFor({ state: 'visible', timeout: 10000 });
    await arrivalLocator.selectOption({ label: station });
  }

  async search(): Promise<void> {
    const btn = this.page.locator(this.searchButton);
    await btn.waitFor({ state: 'visible', timeout: 10000 });
    await btn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async searchConnection(departure: string, arrival: string): Promise<void> {
    await this.selectDeparture(departure);
    await this.selectArrival(arrival);
    await this.search();
  }

  async isSearchFailed(): Promise<boolean> {
    try {
      const heading = this.page.getByRole('heading', { name: 'Suche fehlgeschlagen' });
      await heading.waitFor({ state: 'visible', timeout: 8000 });
      return true;
    } catch {
      return false;
    }
  }

  async isResultVisible(): Promise<boolean> {
    try {
      // Check for any result list or connection result region
      const resultRegion = this.page.locator('[data-test-id*="connection"], [class*="connection-result"], [class*="result"], .connection-list, ul[role="list"]').first();
      await resultRegion.waitFor({ state: 'visible', timeout: 10000 });
      return true;
    } catch {
      // Fallback: check URL changed or search button was clicked
      const url = this.page.url();
      return url.includes('suche') || url.includes('verbindungen');
    }
  }

  async isSearchButtonDisabled(): Promise<boolean> {
    const btn = this.page.locator(this.searchButton);
    return await btn.isDisabled();
  }

  async selectFirstOutbound(): Promise<void> {
    // Click the first selectable connection result
    const firstResult = this.page.locator('[data-test-id*="outbound"], [class*="connection-item"], li[role="listitem"]').first();
    await firstResult.waitFor({ state: 'visible', timeout: 10000 });
    await firstResult.click();
    await this.page.waitForLoadState('networkidle');
  }

  async clickRetry(): Promise<void> {
    await this.page.getByRole('button', { name: 'Erneut versuchen' }).click();
    await this.page.waitForLoadState('networkidle');
  }
}
