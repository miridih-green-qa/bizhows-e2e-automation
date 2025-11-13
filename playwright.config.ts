// import { defineConfig } from '@playwright/test';
// import * as dotenv from 'dotenv';

// // ✅ 로컬일 때만 .env 로드
// if (process.env.CI !== 'true') {
//   dotenv.config();
// }


// export default defineConfig({
//   testDir: 'tests',
//   retries: 0,
//   timeout: 60_000,
//   reporter: [['html', { outputFolder: 'playwright-report' }]],
//   use: {
//     baseURL: process.env.STAGING_URL ?? 'http://ab-www.bizhows.com',
//     headless: true,
//     trace: 'on-first-retry',
//     screenshot: 'only-on-failure',
//     video: 'retain-on-failure',
//   },
// });

import { defineConfig } from '@playwright/test';

const STAGING_URL = process.env.STAGING_URL ?? 'https://ab-www.bizhows.com/ko';

export default defineConfig({
  use: {
    baseURL: STAGING_URL,                  // / 로 이동할 때 필요(지금 코드는 절대 URL이라도 문제 없음)
    locale: 'ko-KR',                       // 버튼 라벨 EN 변환 방지
    timezoneId: 'Asia/Seoul',
    viewport: { width: 1440, height: 900 },// 헤더 접힘(햄버거) 방지 → [data-f="BL-a45d"] 노출 보장
    ignoreHTTPSErrors: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  // 필요시 테스트 타임아웃 살짝 여유
  timeout: 30_000,
});


