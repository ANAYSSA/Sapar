import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phrases, translate } from '../src/i18n/translate';
import { ru } from '../src/ui/ru';
import { solve } from '../src/domain';
import { presets, loadPreset } from '../src/data';
import { makeScenarios } from '../experiments/scenarios';
import summary from '../experiments/results/summary.json';

const cyrillic = /[А-Яа-яЁё]/;
function check(text: string) {
  assert.equal(translate('ru', text), text);
  assert.doesNotMatch(translate('en', text), cyrillic, text);
  assert.ok(translate('kk', text).length > 0, text);
}
function leaves(object: object): string[] {
  return Object.values(object).flatMap((v) =>
    typeof v === 'string' ? [v] : leaves(v),
  );
}
test('all section copy, preset data, experiment maps and computed venue reasons have translations', () => {
  leaves(ru).forEach(check);
  for (const preset of presets) {
    check(preset.name);
    check(preset.description);
    const { data, params, history } = loadPreset(preset.id);
    const result = solve(data, params, history);
    Object.values(result.reasons).forEach(check);
    if (result.ticketIssue) check(result.ticketIssue.reason);
    for (const v of data.venues)
      [v.name, v.theme, v.description].forEach(check);
  }
  for (const s of makeScenarios()) {
    [s.title, s.variant, s.label].forEach(check);
    for (const v of s.data.venues)
      [v.name, v.theme, v.description].forEach(check);
    Object.values(solve(s.data, s.params).reasons).forEach(check);
  }
  check(summary.counterexample);
  summary.rows.forEach((r) => {
    if (r.reason) check(r.reason);
  });
});
test('templates preserve every parameter, and Russian source keys are unique', () => {
  assert.equal(new Set(phrases.map((row) => row[0])).size, phrases.length);
  const fields = (s: string) =>
    [...s.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort();
  for (const [ru, kk, en] of phrases) {
    assert.deepEqual(fields(kk), fields(ru), ru);
    assert.deepEqual(fields(en), fields(ru), ru);
    assert.doesNotMatch(en, cyrillic, ru);
  }
});
test('ticket warning uses exact times and delay in Kazakh and English', () => {
  const { data, params, history } = loadPreset('ticket-late');
  const issue = solve(data, params, history).ticketIssue!;
  assert.equal(
    translate('en', issue.reason),
    'C → B: departure 10:26 + 15 min = 10:41. Session at 10:40, late by 1 min.',
  );
  assert.equal(
    translate('kk', issue.reason),
    'C → B: шығу 10:26 + 15 мин = 10:41. Сеанс 10:40, кешігу 1 мин.',
  );
});
test('changes and compound fields retain IDs, time and every selected theme', () => {
  assert.equal(
    translate('en', 'Старт в 10:00 · 60 мин · музыка, история'),
    'Start at 10:00 · 60 min · music, history',
  );
  assert.equal(translate('kk', 'ремёсла, история'), 'қолөнер, тарих');
  assert.equal(
    translate('en', 'A · Зал домбры. Плановый выход в 10:55.'),
    'A · Dombra Hall. Planned departure at 10:55.',
  );
  check(
    'C завершена в 10:31. A исключена: после C окончание в 11:01, лимит прогулки 11:00. Не хватает 1 мин.',
  );
  check(
    'Открытие — введите время в формате ЧЧ:ММ. Новые условия ещё не применены. Сохранён предыдущий расчёт.',
  );
  assert.equal(translate('en', 'X7 · Jazz Lab'), 'X7 · Jazz Lab');
});
test('«Визит завершён» по-казахски — завершение посещения, а не всей поездки', () => {
  assert.equal(translate('kk', 'Визит завершён'), 'Бару аяқталды');
});
