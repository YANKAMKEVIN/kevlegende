import { defineConfig, devices } from '@playwright/test';

const executablePath = process.env.PW_CHROMIUM || undefined;
/** Port du serveur de test (4173 par défaut ; PORT=xxxxx sur une machine partagée). */
const port = Number(process.env.PORT || 4173);

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'off',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: { command: `npx vite preview --port ${port} --strictPort`, url: `http://localhost:${port}`, reuseExistingServer: !process.env.CI, timeout: 60_000 },
  projects: [{ name: 'mobile', use: { ...devices['Pixel 7'], deviceScaleFactor: 1 } }],
});
