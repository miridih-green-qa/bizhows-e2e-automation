import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://ab-www.bizhows.com/ko');
  await page.getByRole('button', { name: '로그인' }).click();
  await page.getByRole('textbox', { name: '이메일' }).click();
  await page.getByRole('textbox', { name: '이메일' }).press('CapsLock');
  await page.getByRole('textbox', { name: '이메일' }).fill('');
  await page.getByRole('textbox', { name: '이메일' }).press('CapsLock');
  await page.getByRole('textbox', { name: '이메일' }).fill('cp.qa.test13@miridih.com');
  await page.getByRole('textbox', { name: '비밀번호' }).click();
  await page.getByRole('textbox', { name: '비밀번호' }).fill('test1234!!');
  await page.locator('form').getByRole('button', { name: '로그인' }).click();
  await page.getByRole('button', { name: '커프테스트13님' }).click();
  await page.getByRole('link', { name: '커프테스트13 님' }).click();
});
