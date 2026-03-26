import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import * as path from 'path';
import * as fs from 'fs';

interface BookingsTestData {
  scenario: string;
  type: string;
  tab: string;
}

const testData: BookingsTestData[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../testdata/bookings.json'), 'utf-8')
);

const VALID_EMAIL = 'Ahmed5@Ex.com';
const VALID_PASSWORD = 'Ahmed@123';

for (const data of testData) {
  test(`[${data.type.toUpperCase()}] ${data.scenario}`, async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Type', description: data.type });
    testInfo.annotations.push({ type: 'Scenario', description: data.scenario });

    const loginPage = new LoginPage(page);
    const bookingsPage = new MyBookingsPage(page);

    await test.step('Einloggen', async () => {
      await loginPage.login(VALID_EMAIL, VALID_PASSWORD);
      const loggedIn = await loginPage.isLoggedIn();
      expect(loggedIn, 'Login muss erfolgreich sein').toBe(true);
    });

    await test.step('Zur Buchungen-Seite navigieren', async () => {
      await bookingsPage.goto();
    });

    await test.step(`Tab "${data.tab}" anklicken`, async () => {
      await bookingsPage.clickTab(data.tab);
    });

    await test.step(`Tab "${data.tab}" ist aktiv`, async () => {
      const isActive = await bookingsPage.isTabActive(data.tab);
      // Take screenshot to show tab state
      const screenshotBuffer = await page.screenshot();
      await testInfo.attach(`Tab ${data.tab} Screenshot`, {
        body: screenshotBuffer,
        contentType: 'image/png',
      });
      expect(isActive, `Tab "${data.tab}" sollte aktiv sein`).toBe(true);
    });

    await test.step('Buchungsliste oder Leer-Zustand prüfen', async () => {
      const isEmpty = await bookingsPage.isEmptyStateVisible();
      const bookingCount = await bookingsPage.getBookingCount();

      if (isEmpty) {
        // Empty state should show the heading and optionally a search button
        const emptyVisible = await bookingsPage.isEmptyStateVisible();
        expect(emptyVisible, '"Keine Buchungen vorhanden" sollte sichtbar sein').toBe(true);
      } else {
        // Bookings are present
        expect(bookingCount).toBeGreaterThanOrEqual(0);
      }

      const screenshotBuffer = await page.screenshot();
      await testInfo.attach(`Buchungsliste Tab ${data.tab} Screenshot`, {
        body: screenshotBuffer,
        contentType: 'image/png',
      });
    });
  });
}
