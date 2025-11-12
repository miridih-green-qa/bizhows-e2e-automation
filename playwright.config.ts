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

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // 리포트/동영상 등은 기호대로
  use: {
    locale: 'ko-KR',            // 버튼 레이블이 영어(Log in)로 바뀌는 이슈 방지
    timezoneId: 'Asia/Seoul',
    viewport: { width: 1440, height: 900 }, // 모바일/태블릿 반응형 메뉴 회피
    ignoreHTTPSErrors: true,
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});

