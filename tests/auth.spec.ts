import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import type { RegisterData } from '../pages/RegisterPage';
import * as path from 'path';
import * as fs from 'fs';

interface AuthTestData {
  scenario: string;
  type: string;
  action: string;
  email?: string;
  password?: string;
  firstname?: string;
  lastname?: string;
  phone?: string;
  confirmPassword?: string;
  expectedError?: string;
}

const testData: AuthTestData[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../testdata/auth.json'), 'utf-8')
);

for (const data of testData) {
  test(`[${data.type.toUpperCase()}] ${data.scenario}`, async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Type', description: data.type });
    testInfo.annotations.push({ type: 'Scenario', description: data.scenario });

    const loginPage = new LoginPage(page);
    const registerPage = new RegisterPage(page);

    if (data.action === 'login') {
      await test.step('Login-Seite öffnen', async () => {
        await loginPage.goto();
      });

      await test.step('Zugangsdaten eingeben', async () => {
        await loginPage.fillEmail(data.email ?? '');
        await loginPage.fillPassword(data.password ?? '');
      });

      await test.step('Anmelden klicken', async () => {
        await loginPage.submit();
      });

      if (data.type === 'positive') {
        await test.step('Prüfen ob Login erfolgreich', async () => {
          const loggedIn = await loginPage.isLoggedIn();
          expect(loggedIn, 'Benutzer sollte nach dem Login eingeloggt sein').toBe(true);
          expect(page.url()).toContain('/verbindungen/suche');
        });
      } else {
        await test.step('Fehlermeldung prüfen', async () => {
          let errorMessage = '';
          try {
            errorMessage = await loginPage.getErrorMessage();
          } catch {
            // If no alert shown (e.g. empty fields blocked by browser), check we're still on login page
            const url = page.url();
            expect(url).toContain('/anmelden');
            return;
          }

          // Take screenshot for negative test
          const screenshotPath = path.join(
            __dirname,
            `../screenshots/auth_negative_login_${Date.now()}.png`
          );
          const screenshotBuffer = await page.screenshot({ path: screenshotPath });
          await testInfo.attach('Fehlermeldung Screenshot', {
            body: screenshotBuffer,
            contentType: 'image/png',
          });

          if (data.expectedError) {
            expect(errorMessage).toContain(data.expectedError);
          } else {
            // At minimum verify we are still on login page
            expect(page.url()).toContain('/anmelden');
          }
        });
      }
    } else if (data.action === 'register') {
      await test.step('Registrierungsseite öffnen', async () => {
        await registerPage.goto();
      });

      await test.step('Registrierungsdaten eingeben und absenden', async () => {
        const regData: RegisterData = {
          firstname: data.firstname ?? '',
          lastname: data.lastname ?? '',
          email: data.email ?? '',
          phone: data.phone ?? '',
          password: data.password ?? '',
          confirmPassword: data.confirmPassword ?? '',
        };
        await registerPage.register(regData);
      });

      await test.step('Ergebnis prüfen', async () => {
        if (data.expectedError) {
          // Expect error alert
          let errorMessage = '';
          try {
            errorMessage = await registerPage.getErrorMessage();
          } catch {
            // If password mismatch, form may block submission client-side
            const url = page.url();
            expect(url).toContain('/registrieren');
            return;
          }

          // Take screenshot for negative test
          const screenshotPath = path.join(
            __dirname,
            `../screenshots/auth_negative_register_${Date.now()}.png`
          );
          const screenshotBuffer = await page.screenshot({ path: screenshotPath });
          await testInfo.attach('Registrierung Fehlermeldung Screenshot', {
            body: screenshotBuffer,
            contentType: 'image/png',
          });

          expect(errorMessage).toContain(data.expectedError);
        } else {
          // Password mismatch - should stay on register page or show inline error
          const screenshotPath = path.join(
            __dirname,
            `../screenshots/auth_negative_register_mismatch_${Date.now()}.png`
          );
          const screenshotBuffer = await page.screenshot({ path: screenshotPath });
          await testInfo.attach('Passwort-Mismatch Screenshot', {
            body: screenshotBuffer,
            contentType: 'image/png',
          });

          const url = page.url();
          expect(url).toContain('/registrieren');
        }
      });
    } else if (data.action === 'logout') {
      await test.step('Einloggen', async () => {
        await loginPage.login(data.email ?? '', data.password ?? '');
        const loggedIn = await loginPage.isLoggedIn();
        expect(loggedIn, 'Benutzer sollte vor dem Logout eingeloggt sein').toBe(true);
      });

      await test.step('Abmelden', async () => {
        await loginPage.logout();
      });

      await test.step('Weiterleitung zur Login-Seite prüfen', async () => {
        await page.waitForURL(/.*\/anmelden.*/, { timeout: 10000 });
        expect(page.url()).toContain('/anmelden');
      });
    }
  });
}
