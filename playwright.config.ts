import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';

// ✅ 로컬일 때만 .env 로드
if (process.env.CI !== 'true') {
  dotenv.config();
}


export default defineConfig({
  testDir: 'tests',
  retries: 0,
  timeout: 60_000,
  reporter: [['html', { outputFolder: 'playwright-report' }]],
  use: {
    baseURL: process.env.STAGING_URL ?? 'http://ab-www.bizhows.com',
    headless: true,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
