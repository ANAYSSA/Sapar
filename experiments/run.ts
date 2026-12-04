import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatTime } from '../src/domain';
import { analyze } from './analyze';
import { controls } from './controls';

const run = analyze();
const { inputs, expected, rows, modes, feasibleCount } = run;
const { baseline, official } = controls();
const resultDir = join(process.cwd(), 'experiments', 'results');
const docsDir = join(process.cwd(), 'docs');
mkdirSync(resultDir, { recursive: true });
mkdirSync(docsDir, { recursive: true });
const json = (name: string, value: unknown) =>
  writeFileSync(join(resultDir, name), JSON.stringify(value, null, 2) + '\n');
const clock = (t: number | null) => (t === null ? '—' : formatTime(t));
const path = (list: string[]) => list.join(' → ') || '—';
const wait = (n: number | null) => (n === null ? '—' : String(n));

const counterRow = rows.find(
  (b) =>
    b.mode === 'B' &&
    b.feasible &&
    b.count! < b.expectedCount! &&
    b.stops.length > 0 &&
    b.expectedIds[0] !== b.ids[0] &&
    b.stops[0].end < expected.find((e) => e.id === b.id)!.result.stops[0].end,
);
let counterexample = 'В текущей редакции карт контрпример с более ранним первым выходом не найден.';
if (counterRow) {
  const b = counterRow;
  const c = expected.find((e) => e.id === b.id)!.result;
  const s = inputs.find((s) => s.id === b.id)!;
  const first = b.stops[0];
  const alternative = c.stops[0];
  const nextVenue = s.data.venues.find((v) => v.id === alternative.id)!;
  const after =
    Math.max(first.end + s.data.travel[first.id][nextVenue.id], nextVenue.opensAt) + nextVenue.duration;
  counterexample =
    '«' +
    s.title +
    '», ' +
    s.variant +
    '. B выходит из ' +
    first.id +
    ' в ' +
    clock(first.end) +
    ', C начинает с ' +
    alternative.id +
    ' и выходит в ' +
    clock(alternative.end) +
    '. ';
  if (after > nextVenue.closesAt)
    counterexample +=
      'Из ' +
      first.id +
      ' переход до ' +
      alternative.id +
      ' занимает ' +
      s.data.travel[first.id][alternative.id] +
      ' мин. Полный визит закончился бы в ' +
      clock(after) +
      ', закрытие в ' +
      clock(nextVenue.closesAt) +
      '. ';
  counterexample +=
    'B получает ' +
    path(b.ids) +
    ' (' +
    b.count +
    ' доп.), C получает ' +
    path(b.expectedIds) +
    ' (' +
    b.expectedCount +
    ' доп.).';
}

json('inputs.json', inputs);
json('expected.json', expected);
json('actual.json', rows);
json('controls.json', { baseline, official });
json('summary.json', {
  scenarioCount: inputs.length,
  feasibleCount,
  modes,
  counterexample,
  rows: rows.map(({ stops: _stops, expectedIssue: _expectedIssue, ...rest }) => rest),
});
const header = [
  'scenario_id',
  'scenario',
  'mode',
  'expected_feasible',
  'expected_ids',
  'expected_extra_visits',
  'expected_end_min',
  'expected_wait_min',
  'oracle_earliest_arrival_min',
  'oracle_late_min',
  'expected_reason',
  'actual_feasible',
  'actual_ids',
  'total_visits',
  'extra_visits',
  'end_min',
  'wait_min',
  'reported_arrival_min',
  'reported_late_min',
  'reason',
  'reachability_correct',
  'optimal',
  'runtime_ms',
];
const cells = rows.map((r) => [
  r.id,
  r.scenario,
  r.mode,
  r.expectedFeasible,
  r.expectedIds.join('>'),
  r.expectedCount,
  r.expectedEnd,
  r.expectedWaiting,
  r.earliestTicketArrival,
  r.expectedIssue?.late,
  r.expectedIssue?.reason,
  r.feasible,
  r.ids.join('>'),
  r.visits,
  r.count,
  r.end,
  r.waiting,
  r.arrival,
  r.late,
  r.reason,
  r.reachabilityCorrect,
  r.optimal,
  r.runtimeMs,
]);
const csv = [header, ...cells]
  .map((row) => row.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(','))
  .join('\n');
writeFileSync(join(resultDir, 'actual.csv'), csv + '\n');

const lines = [
  '# Сравнение трёх планировщиков SAPAR',
  '',
  'Четыре учебных квартала, 12 билетных сценариев, 36 расчётов. Эталон допускает сеанс в ' +
    feasibleCount +
    ' случаях. В таблице ниже «оптимум» означает совпадение числа дополнительных визитов, времени последнего выхода и всей последовательности ID.',
  '',
  '| Метод | Верно определил достижимость | Оптимальных расписаний |',
  '|---|---:|---:|',
  ...modes.map(
    (m) =>
      '| ' +
      m.mode +
      ' | ' +
      m.reachabilityCorrect +
      ' / ' +
      inputs.length +
      ' | ' +
      m.optimal +
      ' / ' +
      feasibleCount +
      ' |',
  ),
  '',
  '## Повторить проверку',
  '',
  'Из корня репозитория выполните `npm ci` и `npm run experiment`. Чтобы распечатать одну строку с расписанием, выполните `npm run experiment -- --row 01-kui-base C`. Для проверки нового условия измените исходный JSON в `experiments/inputs/` и повторите команду. Автопроверка прерывает прогон при несовпадении точного метода с эталоном или при неверном времени в любом выполнимом расписании.',
  '',
  'Исходные карты лежат в [inputs](../experiments/inputs/). Для каждого варианта сохранены [полные входы](../experiments/results/inputs.json), [эталонные расписания](../experiments/results/expected.json), [фактические расписания](../experiments/results/actual.json), [таблица CSV](../experiments/results/actual.csv) и [контрольные прогоны](../experiments/results/controls.json). На экране «Демо и данные» доступна та же [сводка](../experiments/results/summary.json).',
  '',
  '## Правила и измерение',
  '',
  '- A обходит дополнительные площадки по возрастанию ID. Выбрав первую допустимую в остатке списка, навсегда сдвигает указатель за неё. Если в остатке перед сеансом нет ни одного подходящего кандидата, идёт на билет. После сеанса продолжает с текущего указателя. Например, после выбранной C площадки A и B уже пропущены.',
  '- B повторно рассматривает все оставшиеся дополнительные площадки и выбирает самый ранний полный выход, затем меньший ID. Если кандидатов до сеанса нет, идёт на билет. После билета сравнивает оставшиеся варианты так же.',
  '- A и B перед билетом проверяют часы работы, полный визит с ожиданием, бюджет и прямой переход от кандидата к сеансу. Они не превращают обязательный билет в обычное посещение при опоздании.',
  '- C вызывает тот же точный планировщик, которым пользуется приложение. Билет даёт ноль дополнительных визитов. У всех методов переход зависит от направления, ожидание входит в бюджет.',
  '- Эталон независимо создаёт **все упорядоченные подмножества ID**, в том числе с неверной темой и порядком, и заново рассчитывает каждый шаг. Он сортирует допустимые расписания по трём правилам, не импортируя исполняемый код основного планировщика. Все опубликованные выполнимые ответы дополнительно проходят повторную проверку прибытия, ожидания, начала, конца, перехода и типа визита. Для недостижимого сеанса эталон отдельно проверяет прибытие после каждого допустимого префикса.',
  '- Знаменатель оптимальности включает все выполнимые по эталону случаи, даже если эвристика пропустила билет. Сравнение runtime — медиана 31 вызова после одного разогрева, миллисекунды, Node.js ' +
    process.version +
    '. Для C замер включает штатную валидацию и подготовку объяснений. Чтение файлов, построение эталона и вывод исключены. Числа времени зависят от компьютера и нагрузки.',
  '',
  '## Изменения входа',
  '',
  '| Карта | Площадок | Настройка базового сеанса | Переход и значения, мин | Что проверяем |',
  '|---|---:|---|---|---|',
];
for (let i = 0; i < inputs.length; i += 3) {
  const [s, edge, early] = inputs.slice(i, i + 3);
  const [from, to] = edge.changed!.split(' → ');
  lines.push(
    '| ' +
      s.title +
      ' | ' +
      s.data.venues.length +
      ' | ' +
      clock(s.data.ticket.start) +
      '–' +
      clock(s.data.ticket.end) +
      ', ранний ' +
      clock(early.data.ticket.start) +
      '–' +
      clock(early.data.ticket.end) +
      ' | ' +
      edge.changed +
      ' · ' +
      s.data.travel[from][to] +
      ' → ' +
      edge.data.travel[from][to] +
      ' | ' +
      s.note +
      ' |',
  );
}
lines.push(
  '',
  'Каждый изменённый вход создаётся заново из исходного. Перенос билета сохраняет его длительность. Увеличение времени перехода меняет одну ячейку матрицы.',
  '',
  '## Все билетные результаты',
  '',
  '«Доп.» — количество подходящих дополнительных визитов. Полное число остановок в выполнимой строке на одну больше. При отсутствии расписания время выхода и ожидание не определены. Для таких строк показаны прибытие, рассчитанное данным методом, и отдельно самое раннее прибытие по эталону.',
  '',
  '| Сценарий | Метод | Эталон | Расписание или причина | Доп. | Ожид., мин | Выход | Runtime, мс |',
  '|---|---|---|---|---:|---:|---|---:|',
);
for (const row of rows) {
  const target = row.expectedFeasible ? path(row.expectedIds) : 'Недостижим';
  const diagnosis =
    row.mode === 'C'
      ? row.reason
      : row.reason +
        ' (' +
        clock(row.arrival) +
        ', опоздание ' +
        row.late +
        ' мин). Самое раннее прибытие по эталону — ' +
        clock(row.earliestTicketArrival) +
        '.';
  const actual = row.feasible ? path(row.ids) : diagnosis;
  lines.push(
    '| ' +
      [
        row.scenario,
        row.mode,
        target,
        actual,
        wait(row.count),
        wait(row.waiting),
        clock(row.end),
        row.runtimeMs.toFixed(6),
      ].join(' | ') +
      ' |',
  );
}
lines.push(
  '',
  '## Где выбор ближайшего окончания проигрывает',
  '',
  '' + counterexample,
  '',
  '## Сравнение без билета по странице 20',
  '',
  '| Вход | Метод | Маршрут | Визитов | Ожидание, мин | Конец |',
  '|---|---|---|---:|---:|---|',
  ...baseline.map(
    (b) => '| ' + [b.label, b.mode, path(b.ids), b.count, b.waiting, clock(b.end)].join(' | ') + ' |',
  ),
  '',
  '## Расписания контрольного примера',
  '',
  'Фактический выход сохраняется отдельным событием. Каждый прогон начинается заново. Полные метрики и ожидаемые времена сохранены в controls.json.',
  '',
  '| Условия | Завершённый визит | Оставшиеся визиты, начало–конец | Объяснение |',
  '|---|---|---|---|',
);
for (const c of official) {
  const result = c.result;
  const after = c.history.map((h) => h.id + ' · выход ' + clock(h.actualExit)).join(', ') || '—';
  const stops = result.stops.map((s) => s.id + ' ' + clock(s.start) + '–' + clock(s.end)).join(' → ') || '—';
  let note = 'Запас ' + result.slack + ' мин.';
  if (result.ticketIssue) note = result.ticketIssue.reason;
  if (c.label === 'После C в 10:31' || c.label === 'Билет · 90 мин') note += ' ' + result.reasons.A;
  if (c.label === 'Музыка · 40 мин') note += ' ' + result.reasons.A;
  lines.push('| ' + [c.label, after, stops, note].join(' | ') + ' |');
}
writeFileSync(join(docsDir, 'EXPERIMENT.md'), lines.join('\n') + '\n');
console.table(modes);
console.log(
  'Проверены ' +
    rows.length +
    ' расписаний/решений, ' +
    official.length +
    ' контрольных строк и ' +
    baseline.length +
    ' строк базового сравнения.',
);
const arg = process.argv.indexOf('--row');
if (arg >= 0) {
  const row = rows.find((r) => r.id === process.argv[arg + 1] && r.mode === process.argv[arg + 2]);
  if (!row) throw new Error('Неизвестная строка. Пример: --row 01-kui-base C');
  console.log(JSON.stringify(row, null, 2));
}
