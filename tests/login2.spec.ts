import { test, expect } from '@playwright/test';


const BASE_URL =
  process.env.STAGING_URL ?? 'https://ab-www.bizhows.com/ko';

test('로그인 성공 플로우', async ({ page, context }) => {

  test.setTimeout(60_000);

  console.log('URL after goto:', page.url());
  await page.screenshot({ path: 'before-nav.png', fullPage: true });

  const ID = process.env.TEST_USERNAME ?? 'cp.qa.test13@miridih.com';
  const PW = process.env.TEST_PASSWORD ?? 'test1234!!';

  await context.setExtraHTTPHeaders({
    'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.6',
  });

  // 너무 빡빡하지 않게 domcontentloaded + 45초
  await page.goto(BASE_URL, {
    waitUntil: 'domcontentloaded',
    timeout: 45_000,
  });

  console.log('URL after goto:', page.url());
  await page.screenshot({ path: 'before-nav.png', fullPage: true });

  // 헤더 준비
  const nav = page.locator('nav[data-f="MN-9256"]');
  await expect(nav).toBeVisible({ timeout: 15_000 });

  // 로그인 트리거 (data-f로 정확히)
  let loginBtn = nav
    .locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]')
    .first();

  await expect(loginBtn).toBeVisible({ timeout: 15_000 });
  await expect(loginBtn).toBeEnabled();
  await loginBtn.click();

  // ===== 로그인 폼 입력 =====
  const emailInput = page.getByRole('textbox', {
    name: /이메일|아이디/i,
  });
  const pwInput = page.getByRole('textbox', {
    name: /비밀번호/i,
  });

  await expect(emailInput).toBeVisible({ timeout: 10_000 });
  await expect(pwInput).toBeVisible({ timeout: 10_000 });

  await emailInput.fill(ID);
  await pwInput.fill(PW);

  // 모달 로그인 버튼 (data-f 기준)
  const submit = page.locator('button[data-f="FM-08ee"]').first();
  await expect(submit).toBeVisible({ timeout: 10_000 });

  // ❌ networkidle 기다리지 말고
  // ⭕ "성공 신호" 요소를 직접 기다리기
  await submit.click();

  // 성공 신호(주문/배송조회 or 마이페이지)
  const success = page
    .getByRole('button', { name: /주문.?배송.?조회/i })
    .or(page.getByRole('link', { name: /주문.?배송.?조회/i }))
    .or(page.getByRole('link', { name: /마이페이지/i }));

  await expect(success).toBeVisible({ timeout: 20_000 });

  // 로그인/회원가입은 사라져야 함
  const loginOrSignup = page
    .locator('li[data-f="BL-a45d"] button[data-f="NB-2756"]')
    .or(page.locator('li[data-f="BL-f119"] button[data-f="NB-2756"]'));

  // detach 되어도 통과하도록: 안 보이는 걸 확인
  await expect(loginOrSignup).not.toBeVisible({ timeout: 10_000 });
});
