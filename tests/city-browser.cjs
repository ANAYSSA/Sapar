// Optional integration test. Set SAPAR_BROWSER_URL to a local production export.
// Install Playwright in the external browser-testing environment.
const test = require('node:test');
const assert = require('node:assert/strict');
const url = process.env.SAPAR_BROWSER_URL;
test(
  'a changed city route fits automatically, and failed storage writes are announced',
  { skip: !url },
  async () => {
    const { chromium } = require('playwright');
    const browser = await chromium.launch(
      process.env.SAPAR_BROWSER_CHANNEL
        ? { channel: process.env.SAPAR_BROWSER_CHANNEL }
        : {},
    );
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'reduce',
      });
      await page.addInitScript(() => {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (
            key === 'mura-city-v1' &&
            document.documentElement.dataset.simulateDiskFull === 'true'
          )
            throw new DOMException('test disk full', 'QuotaExceededError');
          return original.call(this, key, value);
        };
      });
      await page.goto(new URL('/city', url).href);
      const map = page.getByTestId('city-map');
      for (let i = 0; i < 3; i++)
        await page
          .getByRole('button', { name: 'Приблизить карту', exact: true })
          .click();
      const zoomed = await map.locator('svg').getAttribute('viewBox');
      await page
        .getByRole('button', { name: 'Архитектура', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Подобрать прогулку', exact: true })
        .click();
      for (const name of [
        'Байтерек',
        'Дворец мира и согласия',
        'Дворец Независимости',
      ])
        await map
          .getByRole('button', { name: 'Карта Астаны · ' + name, exact: true })
          .waitFor();
      assert.notEqual(await map.locator('svg').getAttribute('viewBox'), zoomed);
      await page.evaluate(() => {
        document.documentElement.dataset.simulateDiskFull = 'true';
      });
      await page.getByRole('button', { name: 'Музыка', exact: true }).click();
      await page
        .getByRole('alert')
        .filter({ hasText: 'не сохранило изменения' })
        .waitFor();
      await page.getByRole('button', { name: 'English', exact: true }).click();
      await page
        .getByRole('alert')
        .filter({ hasText: 'could not save' })
        .waitFor();
      await page.getByRole('button', { name: 'Қазақша', exact: true }).click();
      await page
        .getByRole('alert')
        .filter({ hasText: 'сақтай алмады' })
        .waitFor();
      await page.evaluate(() => {
        delete document.documentElement.dataset.simulateDiskFull;
      });
      await page.getByRole('button', { name: 'Сәулет', exact: true }).click();
      await page.getByRole('alert').waitFor({ state: 'hidden' });
      await page.reload();
      await page
        .getByRole('heading', { name: 'Астананы жаяу аралау', exact: true })
        .waitFor();
      assert.equal(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem('mura-city-v1')).theme,
        ),
        'architecture',
      );
    } finally {
      await browser.close();
    }
  },
);
