const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE_URL = 'http://127.0.0.1:5173';
const SHOT_DIR = path.resolve(process.cwd(), 'qa/screenshots');
const REPORT_PATH = path.resolve(process.cwd(), 'qa/reports/ui-test-report.json');

fs.mkdirSync(SHOT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });

const results = [];

async function step(name, fn) {
  const startedAt = new Date().toISOString();
  try {
    await fn();
    results.push({ name, status: 'passed', startedAt, finishedAt: new Date().toISOString() });
  } catch (error) {
    results.push({ name, status: 'failed', startedAt, finishedAt: new Date().toISOString(), error: String(error) });
    throw error;
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 2300 } });

  async function shot(name) {
    await page.screenshot({ path: path.join(SHOT_DIR, `${name}.png`), fullPage: true });
  }

  async function goHome() {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=How are you feeling?', { timeout: 15000 });
  }

  try {
    await step('login-page', async () => {
      await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
      await page.waitForSelector('text=Continue with Google', { timeout: 15000 });
      await shot('01-login-page');
    });

    await step('home-page', async () => {
      await goHome();
      await shot('02-home-page');
    });

    await step('peaceful-meditation-flow', async () => {
      await goHome();
      await page.getByRole('button', { name: 'Peaceful' }).click();
      await page.waitForSelector('text=Mood Recorded');
      await shot('03-mood-response-peaceful');

      await page.getByRole('button', { name: 'Start Meditation' }).click();
      await page.waitForSelector('text=Deep Breathing');
      await shot('04-meditation-page');

      // Complete meditation via skip-forward control (3rd control button)
      await page.locator('main div.flex.items-center.gap-6 button').nth(2).click();
      await page.waitForSelector('text=Inner Peace Achieved');
      await shot('05-meditation-complete-page');

      await page.getByRole('button', { name: 'Write in Journal' }).click();
      await page.waitForSelector('text=Mood Journal');
      await page.fill('input[placeholder*="title"]', 'Calm after breathing');
      await page.fill('textarea', 'I feel better now after the session.');
      await shot('06-journal-page');

      await page.locator('header button').nth(1).click();
      await page.waitForSelector('text=Beautifully Written');
      await shot('07-journal-saved-page');
    });

    await step('excited-goal-flow', async () => {
      await goHome();
      await page.getByRole('button', { name: 'Excited' }).click();
      await page.waitForSelector('text=You\'re Feeling Excited!');
      await shot('08-mood-response-excited');

      await page.getByRole('button', { name: 'Set a Goal' }).click();
      await page.waitForSelector('text=Set a Goal');
      await page.fill('input[placeholder*="project"]', 'Learn Spanish basics');
      await page.fill('input[placeholder*="weekend"]', 'In 45 days');
      await shot('09-set-goal-page');

      await page.getByRole('button', { name: 'Save Goal' }).click();
      await page.waitForSelector('text=My Goals');
      await shot('10-goal-management-page');

      await page.getByRole('button', { name: /Learn a New Language/ }).click();
      await page.waitForSelector('text=Goal Details');
      await shot('11-goal-detail-page');

      await page.locator('header button').nth(1).click();
      await page.waitForSelector('text=Set Reminder');
      await page.getByRole('button', { name: 'Weekly' }).click();
      await shot('12-goal-reminder-page');

      await page.getByRole('button', { name: 'Save Reminder' }).click();
      await page.waitForSelector('text=You\'re All Set!');
      await shot('13-reminder-saved-page');

      await page.getByRole('button', { name: 'View Goal' }).click();
      await page.waitForSelector('text=Goal Details');
      await page.getByRole('button', { name: 'Check In' }).click();
      await page.waitForSelector('text=Great Progress!');
      await shot('14-checkin-success-page');
    });

    await step('sad-chat-and-music-flow', async () => {
      await goHome();
      await page.getByRole('button', { name: 'Sad' }).click();
      await page.waitForSelector('text=It\'s Okay to Feel Sad');
      await shot('15-mood-response-sad');

      await page.getByRole('button', { name: 'Talk to Luna' }).click();
      await page.waitForSelector('text=Luna');
      await page.waitForTimeout(1800);
      await shot('16-first-aid-page');

      await page.fill('input[placeholder*="Share how you feel"]', 'I feel stressed by work today');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2500);
      await shot('17-first-aid-chat-message');

      const breathingBtn = page.getByRole('button', { name: 'Breathing exercise' });
      if (await breathingBtn.count()) {
        await breathingBtn.click();
        await page.waitForSelector('text=Done breathing');
        await shot('18-breathing-modal');
        await page.getByRole('button', { name: 'Done breathing' }).click();
      }

      await page.locator('header button').first().click();
      await page.waitForSelector('text=How are you feeling?');

      await page.getByRole('button', { name: 'Sad' }).click();
      await page.getByRole('button', { name: 'Listen to Calming Music' }).click();
      await page.waitForSelector('text=Calming Music');
      await shot('19-calming-music-page');
      await page.getByRole('button', { name: /Ocean Waves|Forest Breeze|Peaceful Rain/ }).first().click();
      await page.waitForTimeout(800);
      await shot('20-calming-music-track-selected');
    });

    await step('angry-exercise-flow', async () => {
      await goHome();
      await page.getByRole('button', { name: 'Angry' }).click();
      await page.waitForSelector('text=Feeling Angry?');
      await shot('21-mood-response-angry');

      await page.getByRole('button', { name: 'Release Exercise' }).click();
      await page.waitForSelector('text=Release Exercise');
      await shot('22-release-exercise-page');

      await page.getByRole('button', { name: 'Start Exercise' }).click();
      await page.waitForSelector('text=Complete Session');
      await shot('23-release-exercise-started');

      await page.getByRole('button', { name: 'Complete Session' }).click();
      await page.waitForSelector('text=Session Complete');
      await shot('24-session-complete-page');
    });

    await step('down-warm-hug-flow', async () => {
      await goHome();
      await page.getByRole('button', { name: 'Down' }).click();
      await page.waitForSelector('text=Feeling a Bit Down');
      await shot('25-mood-response-down');

      await page.getByRole('button', { name: 'Get a Warm Hug' }).click();
      await page.waitForSelector('text=Warm Hug');
      await shot('26-warm-hug-page');

      await page.getByRole('button', { name: 'Music' }).click();
      await page.waitForSelector('text=Calming Music');
      await shot('27-warm-hug-to-music');
    });
  } finally {
    await browser.close();
    fs.writeFileSync(REPORT_PATH, JSON.stringify(results, null, 2));
  }
})();
