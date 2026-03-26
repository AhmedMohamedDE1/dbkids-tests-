import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [
    ['allure-playwright', { outputFolder: 'allure-results' }],
    ['html', { open: 'never' }],
    ['list'],
  ],
  use: {
    baseURL: 'https://main-dbkids-dbkids.apps.ocp4.innershift.sodigital.io',
    httpCredentials: {
      username: 'soprasteria',
      password: 'c5b9b860-740a-4e91-b1a9-5925c720fa8c',
    },
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    headless: false,
    locale: 'de-DE',
    actionTimeout: 30000,
    navigationTimeout: 60000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
