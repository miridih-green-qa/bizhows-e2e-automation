import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';

/**
 * 🔹 로컬 실행일 때만 `.env` 로드
 *    → GitHub Actions(CI=true) 환경에서는 불필요
 */
if (process.env.CI !== 'true') {
  dotenv.config();
}

// const STAGING_URL = process.env.STAGING_URL ?? 'https://www.bizhows.com/ko';
const STAGING_URL = process.env.STAGING_URL ?? 'https://ab-www.bizhows.com/ko';

export default defineConfig({
  testDir: 'tests',

  // 🔹 테스트 전체 타임아웃 (각 테스트별)
  timeout: 60_000,   // 필요시 90_000으로 변경 가능

  retries: 0,

  // 🔹 HTML 리포트 출력
  reporter: [['html', { outputFolder: 'playwright-report' }]],

  use: {
    baseURL: STAGING_URL,                   // page.goto('/') 사용 가능
    headless: true,
    locale: 'ko-KR',                        // 영어 UI 방지
    timezoneId: 'Asia/Seoul',
    viewport: { width: 1440, height: 900 }, // 햄버거 메뉴 방지
    ignoreHTTPSErrors: true,

    trace: 'retain-on-failure',             // 실패 케이스 trace 저장
    screenshot: 'only-on-failure',          // 실패 시 스크린샷
    video: 'retain-on-failure',             // 실패 시 영상 저장
  },
});
