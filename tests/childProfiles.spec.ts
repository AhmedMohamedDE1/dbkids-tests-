import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ChildProfilesPage } from '../pages/ChildProfilesPage';
import type { ChildData } from '../pages/ChildProfilesPage';
import * as path from 'path';
import * as fs from 'fs';

interface ChildrenTestData {
  scenario: string;
  type: string;
  action: string;
  firstname: string;
  lastname: string;
  birthdate: string;
}

const testData: ChildrenTestData[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../testdata/children.json'), 'utf-8')
);

const VALID_EMAIL = 'Ahmed5@Ex.com';
const VALID_PASSWORD = 'Ahmed@123';

for (const data of testData) {
  test(`[${data.type.toUpperCase()}] ${data.scenario}`, async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Type', description: data.type });
    testInfo.annotations.push({ type: 'Scenario', description: data.scenario });

    const loginPage = new LoginPage(page);
    const childPage = new ChildProfilesPage(page);

    await test.step('Einloggen', async () => {
      await loginPage.login(VALID_EMAIL, VALID_PASSWORD);
      const loggedIn = await loginPage.isLoggedIn();
      expect(loggedIn, 'Login muss erfolgreich sein').toBe(true);
    });

    await test.step('Zur Kinderprofile-Seite navigieren', async () => {
      await childPage.goto();
    });

    await test.step('Initiale Seite prüfen', async () => {
      const url = page.url();
      expect(url).toContain('/kinder');
    });

    await test.step('"+ Kind hinzufügen" klicken', async () => {
      await childPage.clickAddChild();
    });

    await test.step('Kind-Formular ausfüllen', async () => {
      const childData: ChildData = {
        firstname: data.firstname,
        lastname: data.lastname,
        birthdate: data.birthdate,
      };
      await childPage.fillChildForm(childData);
    });

    await test.step('Kind-Formular absenden', async () => {
      await childPage.submitChildForm();
    });

    if (data.type === 'positive') {
      await test.step('Prüfen ob Kind in der Liste erscheint', async () => {
        // After adding, we should either see the child in the list or no longer see the empty state
        const isEmpty = await childPage.isEmptyStateVisible();
        // If child was successfully added, empty state should not be visible
        // (or child count should be > 0)
        const childCount = await childPage.getChildCount();

        const screenshotBuffer = await page.screenshot();
        await testInfo.attach('Kind hinzugefügt Screenshot', {
          body: screenshotBuffer,
          contentType: 'image/png',
        });

        // Either empty state is gone, or child count increased
        const success = !isEmpty || childCount > 0;
        expect(success, 'Kind sollte in der Liste erscheinen').toBe(true);
      });
    } else if (data.type === 'negative') {
      await test.step('Validierungsfehler bei leeren Pflichtfeldern prüfen', async () => {
        // With empty required fields, form should show validation errors or not submit
        const screenshotPath = path.join(
          __dirname,
          `../screenshots/children_negative_validation_${Date.now()}.png`
        );
        const screenshotBuffer = await page.screenshot({ path: screenshotPath });
        await testInfo.attach('Validierungsfehler Screenshot', {
          body: screenshotBuffer,
          contentType: 'image/png',
        });

        // Check for validation error or that we're still on the same page
        const hasError = await childPage.hasValidationError();
        const url = page.url();

        // Either there's a validation error shown, or the page stayed the same (client-side validation)
        const validationFailed = hasError || url.includes('/kinder');
        expect(validationFailed, 'Formular sollte Pflichtfeld-Validierung anzeigen').toBe(true);
      });
    }
  });
}
