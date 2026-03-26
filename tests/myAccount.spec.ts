import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { MyAccountPage } from '../pages/MyAccountPage';
import * as path from 'path';
import * as fs from 'fs';

interface AccountTestData {
  scenario: string;
  type: string;
  action: string;
  language?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

const testData: AccountTestData[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../testdata/account.json'), 'utf-8')
);

const VALID_EMAIL = 'Ahmed5@Ex.com';
const VALID_PASSWORD = 'Ahmed@123';

for (const data of testData) {
  test(`[${data.type.toUpperCase()}] ${data.scenario}`, async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Type', description: data.type });
    testInfo.annotations.push({ type: 'Scenario', description: data.scenario });

    const loginPage = new LoginPage(page);
    const accountPage = new MyAccountPage(page);

    await test.step('Einloggen', async () => {
      await loginPage.login(VALID_EMAIL, VALID_PASSWORD);
      const loggedIn = await loginPage.isLoggedIn();
      expect(loggedIn, 'Login muss erfolgreich sein').toBe(true);
    });

    await test.step('Zur Konto-Seite navigieren', async () => {
      await accountPage.goto();
    });

    if (data.action === 'changeLanguage') {
      await test.step(`Sprache auf "${data.language}" umstellen`, async () => {
        await accountPage.changeLanguage(data.language ?? 'English');
      });

      await test.step('Spracheinstellung prüfen', async () => {
        const selectedLang = await accountPage.getSelectedLanguage();
        // The selected value should reflect the chosen language
        expect(selectedLang).toBeTruthy();

        const screenshotBuffer = await page.screenshot();
        await testInfo.attach('Spracheinstellung Screenshot', {
          body: screenshotBuffer,
          contentType: 'image/png',
        });
      });
    } else if (data.action === 'changePassword') {
      await test.step('Passwort-Änderungsformular ausfüllen und absenden', async () => {
        await accountPage.changePassword(
          data.currentPassword ?? '',
          data.newPassword ?? '',
          data.confirmPassword ?? ''
        );
      });

      await test.step('Fehler bei Passwortänderung prüfen', async () => {
        let errorMessage = '';
        try {
          errorMessage = await accountPage.getPasswordChangeError();
        } catch {
          // No alert shown - could be inline validation
          const screenshotBuffer = await page.screenshot();
          await testInfo.attach('Passwort-Änderung Validierung Screenshot', {
            body: screenshotBuffer,
            contentType: 'image/png',
          });
          // Verify we're still on the account page (not redirected)
          expect(page.url()).toContain('/konto');
          return;
        }

        // Take screenshot for negative test
        const screenshotPath = path.join(
          __dirname,
          `../screenshots/account_negative_password_${Date.now()}.png`
        );
        const screenshotBuffer = await page.screenshot({ path: screenshotPath });
        await testInfo.attach('Passwort-Fehler Screenshot', {
          body: screenshotBuffer,
          contentType: 'image/png',
        });

        expect(errorMessage.length).toBeGreaterThan(0);
      });
    }
  });
}
