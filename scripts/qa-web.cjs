// Start the production export with npm run preview, then npm run qa:web.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');

async function verify() {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      timezoneId: 'Asia/Almaty',
      locale: 'ru',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(11000);
    const failures = [];
    page.on('pageerror', (e) => failures.push(e.message));
    const button = (name) =>
      page
        .getByRole('button', { name, exact: true })
        .filter({ visible: true })
        .last();
    const tab = (name) =>
      page
        .getByRole('tab', { name, exact: true })
        .filter({ visible: true })
        .last();
    const field = (name) =>
      page
        .getByRole('textbox', { name, exact: true })
        .filter({ visible: true })
        .last();
    const text = (name) =>
      page.getByText(name, { exact: true }).filter({ visible: true }).first();
    const see = (name) => text(name).waitFor();
    const direct = async (path) => {
      assert.equal((await page.goto(base + path)).status(), 200, path);
      await button('English').waitFor();
    };
    const overflow = () =>
      page.waitForFunction(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      );
    for (const path of [
      '/',
      '/city?mode=case',
      '/city?mode=real',
      '/explore',
      '/walk',
      '/route',
      '/guide',
      '/venues',
      '/demo',
      '/late-demo',
    ]) {
      await direct(path);
      assert.equal((await page.reload()).status(), 200, path);
      await button('English').waitFor();
    }
    await direct('/');
    await button('Построить маршрут').click();
    await page.waitForURL(
      (url) =>
        url.pathname === '/city' && url.searchParams.get('mode') === 'case',
    );
    assert.equal(await field('Бюджет, мин').inputValue(), '60');
    await button('Построить маршрут').click();
    await see('55 мин');
    await see('5 мин');
    await see('10:55');
    await button('Изменить план').click();
    await field('Бюджет, мин').fill('14');
    await button('Применить изменения').click();
    await page
      .getByText(/15 до 480 минут.*Предыдущий маршрут сохранён/)
      .first()
      .waitFor();
    await button('Расписание').click();
    await see('10:55');
    await button('Изменить план').click();
    await field('Бюджет, мин').fill('37');
    await button('Применить изменения').click();
    await see('10:25');
    await see('12 мин');
    console.log(
      'Discover → map; 60-minute case, invalid budget, preserved result and manual 37-minute budget passed.',
    );
    await button('Изменить план').click();
    await button('95 мин').click();
    await page
      .getByRole('switch', { name: 'Обязательный билет' })
      .last()
      .click();
    await button('Площадка сеанса D').click();
    await field('Начало сеанса').fill('11:00');
    await field('Конец сеанса').fill('10:58');
    await button('Применить изменения').click();
    await page
      .getByText(/Конец сеанса должен быть позже начала/)
      .first()
      .waitFor();
    await field('Конец сеанса').fill('11:20');
    await button('Применить изменения').click();
    await page
      .getByText(/11:00–11:20/)
      .first()
      .waitFor();
    await direct('/demo');
    await button('Сеанс и 95 минут').click();
    await see('11:35');
    await direct('/city?mode=case&view=conditions');
    await button('Откуда C').click();
    await button('Куда B').click();
    await field('Переход C → B, мин').fill('16');
    await button('Применить изменения').click();
    await page
      .getByText(/Переход C → B теперь занимает 16 мин/)
      .first()
      .waitFor();
    await direct('/late-demo');
    await button('Задержаться в C на минуту').click();
    await see('10:41');
    await button('Продолжить без билета').click();
    await button('Сохранить билет').click();
    await button('Продолжить без билета').click();
    await button('Подтвердить отказ от билета').click();
    await page
      .getByText(/10:31–10:56/)
      .first()
      .waitFor();
    await direct('/demo?section=experiment');
    await button('Запустить 36 расчётов').click();
    const downloading = page.waitForEvent('download');
    await button('CSV').click();
    const download = await downloading;
    let csv = '';
    const stream = await download.createReadStream();
    for await (const chunk of stream) csv += chunk.toString();
    assert.equal(csv.trim().split(/\r?\n/).length, 37);
    console.log(
      'Editable session venue/times, directed matrix, ticket consent and 36 result rows passed.',
    );
    await direct('/venues');
    const gallery = button('Карточка Зал домбры');
    const illustration = gallery.locator(':scope > div').first();
    await gallery.hover();
    await page.waitForFunction(
      (element) =>
        new DOMMatrixReadOnly(getComputedStyle(element).transform).a > 1.01,
      await illustration.elementHandle(),
    );
    await gallery.click();
    await page.waitForURL((url) => url.searchParams.get('id') === 'A');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(
      (element) =>
        new DOMMatrixReadOnly(getComputedStyle(element).transform).a === 1,
      await illustration.elementHandle(),
    );
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    console.log(
      'Venue hover, focused card and reduced-motion override passed.',
    );
    await direct('/city?mode=case');
    await tab('Астана').click();
    await tab('Учебный квартал').click();
    for (const width of [360, 390, 768, 840, 1024, 1120, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await overflow();
      await button('English').click();
      await tab('Learning district').waitFor();
      await overflow();
      await button('Қазақша').click();
      await tab('Оқу орамы').waitFor();
      await overflow();
      const labBounds = await tab('Зертхана').boundingBox(),
        guideBounds = await page
          .getByTestId('guide-launcher')
          .last()
          .boundingBox();
      if (labBounds && guideBounds) {
        const overlap =
          labBounds.x < guideBounds.x + guideBounds.width &&
          labBounds.x + labBounds.width > guideBounds.x &&
          labBounds.y < guideBounds.y + guideBounds.height &&
          labBounds.y + labBounds.height > guideBounds.y;
        assert.ok(!overlap, 'Floating guide overlaps Lab at width ' + width);
      }
      await button('Русский').click();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await direct('/demo');
    await button('Сбросить демо').click();
    await page.waitForURL((url) => url.pathname === '/city');
    await button('Развернуть панель').click();
    await field('Бюджет, мин').fill('40');
    await button('Применить изменения').click();
    await see('10:25');
    await button('Свернуть панель').click();
    await button('Развернуть панель').click();
    await button('Начать прогулку').click();
    await field('Фактическое время выхода').waitFor();
    await direct('/explore');
    await button('English').click();
    await see('Astana on foot');
    await page.reload();
    await see('Astana on foot');
    await context.setOffline(true);
    await button('Zoom in').click();
    assert.deepEqual(failures, []);
    console.log(
      '10 direct paths and reloads; desktop/mobile workspace, bottom sheet, follow, 3 languages, 360–1440 px and offline map passed.',
    );
  } finally {
    await browser.close();
  }
}
verify().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
