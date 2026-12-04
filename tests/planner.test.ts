import test from 'node:test';
import assert from 'node:assert/strict';
import { baseData, loadPreset, presets, ticketData } from '../src/data';
import { compareRoutes, completeVisit, formatTime, parseTime, solve, validateDataset, validateHistory, validateParams } from '../src/domain';
import type { Dataset, Params, Stop } from '../src/domain';

const base: Params = { start: 600, budget: 60, interest: 'музыка', ticket: false };
const ticket: Params = { ...base, budget: 95, ticket: true };
const itinerary = (stops: Stop[]) => stops.map(s => [s.id, s.travel, s.arrival, s.wait, s.start, s.end]);
const ids = (stops: Stop[]) => stops.map(s => s.id);

test('01 · старт в 10:00, оба визита, 55 минут в пути и запас 5', () => {
  const plan = solve(baseData, base);
  assert.equal(plan.feasible, true);
  assert.deepEqual(itinerary(plan.stops), [['C', 10, 610, 0, 610, 625], ['A', 5, 630, 0, 630, 655]]);
  assert.deepEqual([plan.count, plan.end, plan.spent, plan.slack, plan.waiting], [2, 655, 55, 5, 0]);
  assert.match(plan.reasons.B, /ремёсла/);
});

test('02 · за 40 минут только C, прямой путь в A включает ожидание', () => {
  const plan = solve(baseData, { ...base, budget: 40 });
  assert.deepEqual(itinerary(plan.stops), [['C', 10, 610, 0, 610, 625]]);
  assert.match(plan.reasons.A, /10:30.*10:55/);
});

test('03 · старт в 10:35, C уже не успеет завершить полный визит', () => {
  const plan = solve(baseData, { ...base, start: 635 });
  assert.deepEqual(itinerary(plan.stops), [['A', 10, 645, 0, 645, 670]]);
  assert.match(plan.reasons.C, /закрытие в 10:45/);
});

test('04 · фактический выход 10:29, пересчёт из C, исходный дедлайн и минута запаса', () => {
  const previous = solve(baseData, base);
  const history = completeVisit(baseData, base, [], 629);
  const plan = solve(baseData, base, history);
  assert.deepEqual(history, [{ ...previous.stops[0], actualExit: 629 }]);
  assert.deepEqual(itinerary(plan.stops), [['A', 5, 634, 0, 634, 659]]);
  assert.deepEqual([plan.slack, plan.spent], [1, 59]);
});

test('05 · независимый выход 10:31, C сохранена, A выходит за лимит на минуту', () => {
  const history = completeVisit(baseData, base, [], 631);
  const snapshot = structuredClone(history);
  const plan = solve(baseData, base, history);
  assert.deepEqual(plan.stops, []);
  assert.equal(plan.slack, 29);
  assert.match(plan.reasons.A, /11:01.*11:00.*1 мин/);
  assert.deepEqual(history, snapshot);
});

test('06 · билет 95 минут, направленные переходы и два дополнительных визита', () => {
  const plan = solve(ticketData, ticket);
  assert.deepEqual(itinerary(plan.stops), [['C', 10, 610, 0, 610, 625], ['B', 15, 640, 0, 640, 660], ['A', 10, 670, 0, 670, 695]]);
  assert.deepEqual(plan.stops.map(s => s.isTicket), [false, true, false]);
  assert.deepEqual([plan.count, plan.spent, plan.slack], [2, 95, 0]);
  assert.equal(ticketData.travel.B.C, 5);
  assert.equal(ticketData.travel.A.B, 5);
});

test('07 · билет 90 минут, для A после B не хватает пяти минут', () => {
  const plan = solve(ticketData, { ...ticket, budget: 90 });
  assert.deepEqual(ids(plan.stops), ['C', 'B']);
  assert.equal(plan.end, 660);
  assert.match(plan.reasons.A, /11:35.*11:30.*5 мин/);
});

test('08 · опоздание из C, отказ от изменения сохраняет билет, согласие даёт A с исходной матрицей', () => {
  const history = completeVisit(ticketData, ticket, [], 626);
  const plan = solve(ticketData, ticket, history);
  assert.equal(plan.feasible, false);
  assert.deepEqual(plan.stops, []);
  assert.equal(plan.ticketIssue?.arrival, 641);
  assert.equal(plan.ticketIssue?.late, 1);
  assert.match(plan.ticketIssue!.reason, /10:26.*15 мин.*10:41.*10:40/);
  assert.deepEqual(solve(ticketData, ticket, history), plan);
  const waived = solve(ticketData, { ...ticket, ticket: false }, history);
  assert.deepEqual(itinerary(waived.stops), [['A', 5, 631, 0, 631, 656]]);
  assert.equal(history[0].actualExit, 626);
});

test('09 · окончание ровно на обеих границах разрешено', () => {
  const { data, params } = loadPreset('boundary');
  const plan = solve(data, params);
  assert.deepEqual(itinerary(plan.stops), [['C', 10, 630, 0, 630, 645]]);
  assert.equal(plan.slack, 0);
});

test('раннее прибытие на B ждёт до сеанса и остаётся до его конца', () => {
  const plan = solve(ticketData, { ...ticket, interest: 'ремёсла' });
  assert.deepEqual(itinerary(plan.stops), [['B', 10, 610, 30, 640, 660]]);
  assert.equal(plan.count, 0);
  assert.equal(plan.waiting, 30);
});

test('лексикографический критерий действует даже при большем ожидании, набор в обратном порядке', () => {
  const d = validateDataset(baseData);
  d.venues = d.venues.filter(v => v.id === 'A' || v.id === 'B').reverse();
  for (const v of d.venues) {
    v.theme = 'музыка';
    v.duration = 10;
    v.opensAt = v.id === 'A' ? 615 : 600;
  }
  // Arrival in A is earlier, but both orders finish at 10:40.
  d.travel.S.A = 5;
  d.travel.S.B = 10;
  d.travel.B.A = 10;
  const plan = solve(d, base);
  assert.deepEqual(ids(plan.stops), ['A', 'B']);
  assert.equal(plan.waiting, 10);
  const reversed = { count: 2, end: plan.end, stops: [...plan.stops].reverse() };
  assert.ok(compareRoutes(plan, reversed) < 0);
});

test('равное количество разрешает ранний выход, исключённая допустимая площадка имеет честное объяснение', () => {
  const d = validateDataset(baseData);
  d.venues.find(v => v.id === 'A')!.opensAt = 600;
  const plan = solve(d, { ...base, budget: 35 });
  assert.deepEqual(ids(plan.stops), ['C']);
  assert.match(plan.reasons.A, /Допустима в другом расписании/);
});

test('направленная матрица допускает более быстрое прибытие только через полный подходящий визит', () => {
  const d = validateDataset(ticketData);
  d.travel.S.B = 50;
  assert.equal(solve(d, ticket).feasible, true); // Full C, then B at 10:40.
  d.ticket.start = 639;
  const plan = solve(d, ticket);
  assert.equal(plan.feasible, false);
  assert.equal(plan.ticketIssue?.arrival, 640);
  assert.equal(plan.ticketIssue?.late, 1);
  assert.match(plan.ticketIssue!.reason, /C → B/);
});

test('обновлённые окна, доступность и исчерпанный бюджет не переписывают историю', () => {
  const d = validateDataset(ticketData);
  const history = completeVisit(d, ticket, [], 625);
  const done = completeVisit(d, ticket, history, 661);
  d.ticket.start = 610;
  d.venues.find(v => v.id === 'C')!.duration = 50;
  d.venues.find(v => v.id === 'C')!.available = false;
  const plan = solve(d, ticket, done);
  assert.equal(plan.feasible, true);
  assert.deepEqual(plan.stops, []); // A would end at 11:36.
  assert.deepEqual(done.map(v => [v.id, v.actualExit]), [['C', 625], ['B', 661]]);
  const overdue = completeVisit(baseData, base, [], 665);
  assert.deepEqual([solve(baseData, base, overdue).slack, overdue[0].actualExit], [-5, 665]);
  assert.deepEqual(solve(baseData, base, overdue).stops, []);
});

test('недоступная площадка, изменённое окно, недоступный сеанс и слишком короткий бюджет различимы', () => {
  const d = validateDataset(ticketData);
  d.venues.find(v => v.id === 'C')!.available = false;
  assert.match(solve(d, base).reasons.C, /недоступна/);
  d.ticket.end = 670;
  assert.match(solve(d, ticket).ticketIssue!.reason, /часы работы/);
  d.ticket.end = 660;
  assert.match(solve(d, { ...ticket, budget: 45 }).ticketIssue!.reason, /лимит прогулки 10:45/);
  d.venues.find(v => v.id === 'B')!.available = false;
  assert.match(solve(d, ticket).ticketIssue!.reason, /недоступна/);
});

test('поля времени, бюджета, направления и уникальность ID проверяются до расчёта', () => {
  assert.equal(parseTime('10:29'), 629);
  assert.equal(formatTime(645), '10:45');
  assert.throws(() => parseTime('10:60'), /Время/);
  assert.throws(() => validateParams({ ...base, budget: 1.5 }), /Бюджет/);
  assert.throws(() => validateParams({ ...base, start: 1439 }), /Бюджет/);
  const d: Dataset = structuredClone(ticketData);
  delete d.travel.C.B;
  assert.throws(() => solve(d, ticket), /C → B/);
  assert.throws(() => validateDataset({ ...d, venues: [d.venues[0], d.venues[0]] }), /ID A/);
});

test('фактический выход не может сократить визит, история не может повторять посещение', () => {
  assert.throws(() => completeVisit(baseData, base, [], 624), /10:25/);
  const history = completeVisit(baseData, base, [], 625);
  assert.throws(() => validateHistory([...history, ...history], baseData, base), /повторная/);
  assert.throws(() => validateHistory([{ ...history[0], arrival: 612 }], baseData, base), /хронологию/);
  const completed = completeVisit(baseData, base, history, 655);
  assert.deepEqual(ids(solve(baseData, base, completed).stops), []);
  assert.throws(() => completeVisit(baseData, base, completed, 660), /нет остановок/);
});

test('все демо загружаются независимо, изменения возвращённого набора не попадают в исходник', () => {
  assert.equal(presets.length, 9);
  for (const p of presets) {
    const { data, params, history } = loadPreset(p.id);
    assert.doesNotThrow(() => solve(data, params, history));
  }
  const a = loadPreset('base-60');
  a.data.travel.S.A = 99;
  a.params.start = 700;
  const b = loadPreset('base-60');
  assert.deepEqual([b.data.travel.S.A, b.params.start], [10, 600]);
});
