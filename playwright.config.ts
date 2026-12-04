import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:4200', trace: 'retain-on-failure' },
  webServer: [
    { command: 'npm run start:api', port: 3001, reuseExistingServer: true },
    { command: 'npm start -- --host localhost', port: 4200, reuseExistingServer: true }
  ]
});
