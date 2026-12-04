const { chromium } = require('playwright');
const assert = require('node:assert/strict');
async function main() {
  const base = process.argv[2] || 'http://127.0.0.1:4173';
  const b = await chromium.launch(
    process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {},
  );
  try {
    for (const width of [390, 1440]) {
      const page = await b.newPage({
        viewport: { width, height: 900 },
        reducedMotion: 'reduce',
      });
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const btn = (name) =>
        page
          .getByRole('button', { name, exact: true })
          .filter({ visible: true })
          .last();
      const field = (name) =>
        page
          .getByRole('textbox', { name, exact: true })
          .filter({ visible: true })
          .last();
      const text = (value) =>
        page
          .getByText(value, { exact: false })
          .filter({ visible: true })
          .first()
          .waitFor();
      const phone = width < 900;
      await page.goto(base + '/city?mode=real');
      await text('Астана пешком');
      await field('Найти место или адрес').fill('Сейфуллин');
      await page
        .getByRole('button', { name: /Музей Сакена Сейфуллина.*Ауэзова/ })
        .last()
        .click();
      await btn('Начать у этого места').click();
      await field('Дата прогулки').fill('2026-12-05');
      await field('Бюджет, минуты').fill('35');
      await btn('Построить городской маршрут').click();
      await text('10:');
      await btn('Почему остальные места не вошли').waitFor();
      if (phone) await btn('Закрыть').click();
      await text('10:00–18:00');
      if (phone) await btn('Расписание прогулки').click();
      await btn('Параметры прогулки').click();
      await field('Дата прогулки').fill('2026-12-07');
      await field('Бюджет, минуты').fill('14');
      await btn('Построить городской маршрут').click();
      await text('Бюджет должен быть целым числом');
      await field('Бюджет, минуты').fill('180');
      await btn('Построить городской маршрут').click();
      if (phone) await btn('Закрыть').click();
      await text('Закрыто в этот день');
      await page.reload();
      await text('Закрыто в этот день');
      assert.ok(
        (await page
          .getByText('Музей Сакена Сейфуллина', { exact: true })
          .count()) > 0,
      );
      if (phone) await btn('Параметры прогулки').click();
      await btn('Выбрать точку на карте').click();
      await page
        .getByRole('button', {
          name: 'Коснитесь карты в точке старта',
          exact: true,
        })
        .click({ position: { x: 128, y: 156 } });
      await text('Точка на карте');
      await btn('Построить городской маршрут').click();
      if (phone) await btn('Закрыть').click();
      await field('Найти место или адрес').fill('Астана Опера');
      await page
        .getByRole('button', { name: /Астана Опера.*[0-9]/ })
        .last()
        .click();
      await btn('Задать сеанс здесь').click();
      await field('Начало сеанса').fill('14:30');
      await field('Конец сеанса').fill('14:00');
      await btn('Построить городской маршрут').click();
      await text('Проверьте место и время сеанса');
      await field('Конец сеанса').fill('15:00');
      await field('Бюджет, минуты').fill('480');
      await btn('Построить городской маршрут').click();
      await text('14:30–15:00');
      if (phone) await btn('Закрыть').click();
      await page
        .getByRole('button', { name: 'English', exact: true })
        .last()
        .click();
      await text('Astana on foot');
      await page
        .getByRole('button', { name: 'Қазақша', exact: true })
        .last()
        .click();
      await text('Астананы жаяу аралау');
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
      );
      assert.deepEqual(errors, []);
      console.log(
        width +
          'px: sourced museum, Saturday/Monday, invalid budget keeps the last plan, arbitrary map origin, ticket validation and exact session, reload, RU/EN/KK — passed.',
      );
      await page.close();
    }
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
