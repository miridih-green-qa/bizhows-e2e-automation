import { test, expect } from '@playwright/test';

const BASE_URL =
  process.env.STAGING_URL ?? 'https://www.bizhows.com/ko';

test('로그인 성공 플로우', async ({ page, context }) => {
  const ID = process.env.TEST_USERNAME ?? 'cp.qa.test13@miridih.com';
  const PW = process.env.TEST_PASSWORD ?? 'test1234!!';

  await context.setExtraHTTPHeaders({
    'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.6',
  });

  // ✅ 한 번만, 좀 느슨한 조건으로 진입
  await page.goto(BASE_URL, {
    waitUntil: 'domcontentloaded',
    timeout: 60_000,
  });

  console.log('URL after goto:', page.url());
  await page.screenshot({ path: 'before-nav.png', fullPage: true });


  // 헤더 준비 준비
  const nav = page.locator('nav[data-f="MN-9256"]');
  await expect(nav).toBeVisible({ timeout: 10_000 });

  // 로그인 트리거 (data-f로 정확히)
  let loginBtn = nav
    .locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]')
    .first();

  if (!(await loginBtn.isVisible().catch(() => false))) {
    const menu = page.getByRole('button', {
      name: /전체메뉴|메뉴|더보기|카테고리/i,
    });
    if (await menu.isVisible().catch(() => false)) {
      await menu.click().catch(() => {});
    }
    loginBtn = nav
      .locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]')
      .first();
  }

  await expect(loginBtn).toBeVisible({ timeout: 10_000 });
  await expect(loginBtn).toBeEnabled();
  await loginBtn.click();

  // ===== 로그인 폼 입력 =====
  const emailInput = page.getByRole('textbox', {
    name: /이메일|아이디/i,
  });
  const pwInput = page.getByRole('textbox', {
    name: /비밀번호/i,
  });

  await expect(emailInput).toBeVisible({ timeout: 5_000 });
  await expect(pwInput).toBeVisible({ timeout: 5_000 });

  await emailInput.fill(ID);
  await pwInput.fill(PW);

  // 🔥 여기! 모달 로그인 버튼만 data-f 로 선택 (strict mode 에 안전)
  const submit = page.locator('button[data-f="FM-08ee"]').first();
  await expect(submit).toBeVisible({ timeout: 5_000 });

  await Promise.all([
    page.waitForLoadState('networkidle'),
    submit.click(),
  ]);

  // 성공 신호(주문/배송조회 or 마이페이지)
  const success = page
    .getByRole('button', { name: /주문.?배송.?조회/i })
    .or(page.getByRole('link', { name: /주문.?배송.?조회/i }))
    .or(page.getByRole('link', { name: /마이페이지/i }));

  await expect(success).toBeVisible({ timeout: 8_000 });

  // 로그인/회원가입은 사라져야 함
  const loginOrSignup = page
    .locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]')
    .or(page.locator('li[data-f="BL-f119"] button[data-f="NB-2756"]'));

  await expect(loginOrSignup).not.toBeVisible({ timeout: 5_000 });
});
