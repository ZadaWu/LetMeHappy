const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 2300 } });
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Sad' }).click();
  await page.getByRole('button', { name: 'Talk to Luna' }).click();
  await page.waitForSelector('text=Luna');
  await page.waitForTimeout(3000);
  await page.fill('input[placeholder*="Share how you feel"]', 'need breathing help');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(3000);
  const breathingBtn = page.getByRole('button', { name: 'Breathing exercise' });
  await breathingBtn.waitFor({ timeout: 10000 });
  await breathingBtn.click();
  await page.waitForSelector('text=Done breathing', { timeout: 10000 });
  await page.screenshot({ path: path.join(process.cwd(), 'qa/screenshots/18-breathing-modal.png'), fullPage: true });
  await browser.close();
})();
