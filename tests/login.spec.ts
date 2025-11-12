import { test, expect } from '@playwright/test';

test.describe('Bizhows 로그인 스모크 테스트', () => {
  test('로그인 성공 시 공통 로그인 후 UI(로그아웃/마이페이지/환영합니다) 노출', async ({ page }) => {
    const BASE_URL = process.env.STAGING_URL ?? 'https://ab-www.bizhows.com/ko';
    const ID = process.env.TEST_USERNAME ?? 'cp.qa.test13@miridih.com';
    const PW = process.env.TEST_PASSWORD ?? 'test1234!!';

    // 1) 진입
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    // (옵션) 쿠키/공지 배너가 있으면 닫기 시도
    const closeCandidates = [
      page.getByRole('button', { name: /닫기|확인|동의/i }),
      page.getByRole('button', { name: /확인/i }),
      page.getByRole('button', { name: /동의/i })
    ];
    for (const c of closeCandidates) {
      try { if (await c.isVisible()) { await c.click({ trial: false }).catch(() => {}); } } catch {}
    }

    // 2) 로그인 진입
    const loginButton = page.getByRole('button', { name: /^로그인$/ });
    await expect(loginButton).toBeVisible({ timeout: 10_000 });
    await loginButton.click();

    // 3) 로그인 입력/제출
    const email = page.getByRole('textbox', { name: /이메일|아이디/i });
    const password = page.getByRole('textbox', { name: /비밀번호/i });
    await expect(email).toBeVisible();
    await expect(password).toBeVisible();
    await email.fill(ID);
    await password.fill(PW);
    await page.locator('form').getByRole('button', { name: /^로그인$/ }).click();

    // 4) 유저메뉴 열어보기(로그아웃/마이페이지가 메뉴 안에 있을 수도 있음)
    //    - 아바타/유저/프로필 트리거 후보 클릭 시도 (있으면 열리고, 없으면 그냥 통과)
    const userMenuToggles = [
      page.getByRole('button', { name: /프로필|내 정보|메뉴|더보기|마이페이지|님$/i }),
      page.getByRole('link',   { name: /마이페이지/i })
    ];
    for (const t of userMenuToggles) {
      try { if (await t.isVisible({ timeout: 1000 }).catch(() => false)) { await t.click().catch(() => {}); } } catch {}
    }

    // 5) “공통 로그인 후 UI” 3가지 중 하나가 보이면 성공
    const logoutBtn = page.getByRole('button', { name: /로그아웃/i });
    const myPage    = page.getByText(/마이페이지/i);
    const welcome   = page.getByText(/환영합니다/i);

    const anyVisible = async () => {
      await Promise.any([
        logoutBtn.waitFor({ state: 'visible', timeout: 8000 }),
        myPage.waitFor({ state: 'visible', timeout: 8000 }),
        welcome.waitFor({ state: 'visible', timeout: 8000 })
      ]);
      return true;
    };

    let success = false;
    try {
      success = await anyVisible();
    } catch {
      // 한 번 더 user menu 열어보고 재시도 (지연/애니메이션 대응)
      for (const t of userMenuToggles) {
        try { if (await t.isVisible({ timeout: 500 }).catch(() => false)) { await t.click().catch(() => {}); } } catch {}
      }
      try { success = await anyVisible(); } catch { success = false; }
    }

    expect(
      success,
      '로그인 성공 후 공통 UI(로그아웃/마이페이지/환영합니다) 중 하나가 보여야 합니다.'
    ).toBeTruthy();

    // (보조) 로그인 버튼은 더 이상 없어야 함
    await expect(page.getByRole('button', { name: /^로그인$/ })).toHaveCount(0);
  });
});
