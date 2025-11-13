
import { test, expect } from '@playwright/test';

test.describe('비즈하우스 로그인 테스트', () => {
  test('로그인 성공 후: 로그인/회원가입 미노출 + 주문배송조회 노출', async ({ page }) => {
    const BASE_URL = process.env.STAGING_URL ?? 'https://ab-www.bizhows.com/ko';
    const ID = process.env.TEST_USERNAME ?? 'cp.qa.test13@miridih.com';
    const PW = process.env.TEST_PASSWORD ?? 'test1234!!';

    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    // (있으면 닫기)
    for (const c of [
      page.getByRole('button', { name: /닫기|확인|동의/i }),
      page.getByRole('button', { name: /확인/i }),
      page.getByRole('button', { name: /동의/i }),
    ]) {
      try { if (await c.isVisible()) await c.click(); } catch {}
    }

    // 로그인 진입
    // const loginTrigger = page.getByRole('button', { name: /로그인/ })
    //   .or(page.getByRole('link', { name: /로그인/ }));
    // await expect(loginTrigger).toBeVisible({ timeout: 10_000 });
    // await loginTrigger.click();
    const loginButton = page.locator('[data-f="BL-a45d"]');
    await expect(loginButton).toBeVisible({ timeout: 10000 });
    await loginButton.click();

    // 로그인 입력
    await page.getByRole('textbox', { name: /이메일|아이디/i }).fill(ID);
    await page.getByRole('textbox', { name: /비밀번호/i }).fill(PW);
    await Promise.all([
      page.waitForLoadState('networkidle'),
      page.locator('form').getByRole('button', { name: /^로그인$/ }).click(),
    ]);

    // 로그인/회원가입 미노출
    await expect(
      page.getByRole('button', { name: /로그인|회원가입/i })
        .or(page.getByRole('link', { name: /로그인|회원가입/i }))
    ).not.toBeVisible({ timeout: 8_000 });

    // 로그인 성공 신호 (주문배송조회 or 로그아웃 or 마이페이지)
    const loginSuccessIndicator =
      page.getByRole('button', { name: /주문.?배송.?조회/i })
        .or(page.getByRole('link', { name: /주문.?배송.?조회/i }))
        // .or(page.getByRole('button', { name: /로그아웃/i }))
        .or(page.getByRole('link', { name: /마이페이지/i }));

    await expect(loginSuccessIndicator).toBeVisible({ timeout: 8_000 });
  });
});