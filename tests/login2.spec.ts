import { test, expect } from '@playwright/test';

test('로그인 성공 플로우', async ({ page, context }) => {
  const ID = process.env.TEST_USERNAME ?? 'cp.qa.test13@miridih.com';
  const PW = process.env.TEST_PASSWORD ?? 'test1234!!';

  // 한국어 고정(선택)
  await context.setExtraHTTPHeaders({ 'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.6' });

  await page.goto('https://ab-www.bizhows.com/ko', { waitUntil: 'domcontentloaded' });

  // 헤더 준비
  const nav = page.locator('nav[data-f="MN-9256"]');
  await expect(nav).toBeVisible({ timeout: 10_000 });

  // 로그인 트리거 (data-f로 정확히)
  let loginBtn = nav.locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]').first();
  if (!(await loginBtn.isVisible().catch(() => false))) {
    const menu = page.getByRole('button', { name: /전체메뉴|메뉴|더보기|카테고리/i });
    if (await menu.isVisible().catch(() => false)) await menu.click().catch(() => {});
    loginBtn = nav.locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]').first();
  }
  await expect(loginBtn).toBeVisible({ timeout: 10_000 });
  await expect(loginBtn).toBeEnabled();
  await loginBtn.click();

  // ▼ 여기서 '로그인' 버튼을 다시 누르지 마세요 (중복/실패 포인트)

  // 모달 범위에서 입력/제출
  const dialog = page.locator('[role="dialog"], article.popup-box').first();
  await expect(dialog).toBeVisible({ timeout: 5_000 });

  await dialog.getByRole('textbox', { name: /이메일|아이디/i }).fill(ID);
  await dialog.getByRole('textbox', { name: /비밀번호/i }).fill(PW);

  const submit = dialog.getByRole('button', { name: /^로그인$/ })
    .or(dialog.locator('button[data-f="FM-08ee"]'));
  await expect(submit).toBeVisible({ timeout: 5_000 });

  await Promise.all([
    page.waitForLoadState('networkidle'),
    submit.click(),
  ]);

  // 성공 신호(더 견고하게: 주문/배송조회 or 마이페이지)
  const success =
    page.getByRole('button', { name: /주문.?배송.?조회/i })
      .or(page.getByRole('link', { name: /주문.?배송.?조회/i }))
      .or(page.getByRole('link', { name: /마이페이지/i }));
  await expect(success).toBeVisible({ timeout: 8_000 });

  // 로그인/회원가입은 사라져야 함
  const loginOrSignup =
    page.locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]')
      .or(page.locator('li[data-f="BL-f119"] button[data-f="NB-2756"]'));
  await expect(loginOrSignup).not.toBeVisible({ timeout: 5_000 });
});