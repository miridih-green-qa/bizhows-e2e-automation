import { test, expect } from '@playwright/test';

test('staging alive smoke', async ({ page }) => {
  await page.goto('/');                        // baseURL + '/'
  await expect(page).toHaveURL(/ab-www\.bizhows\.com/);  // 도메인만 확인
});
