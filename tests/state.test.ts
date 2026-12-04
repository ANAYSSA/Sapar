import { strict as assert } from 'node:assert';
import test from 'node:test';
import { solve } from '../src/domain';
import {
  applyParams,
  decodeWalk,
  finishVisit,
  fresh,
  fromPreset,
  newWalk,
  withoutTicket,
} from '../src/state/model';

const restored = (walk: ReturnType<typeof fresh>) =>
  decodeWalk(JSON.stringify({ version: 1, walk }));

test('ошибка новых параметров оставляет прежнее расписание и сохранение', () => {
  const w = fresh(),
    saved = JSON.stringify(w),
    before = solve(w.data, w.params);
  assert.throws(() => applyParams(w, { ...w.params, budget: -1 }), /Бюджет/);
  assert.equal(JSON.stringify(w), saved);
  assert.deepEqual(solve(restored(w).data, w.params), before);
});
test('сохранение восстанавливает изменённые условия, позицию, историю и исходный лимит', () => {
  const w = finishVisit(fromPreset('ticket-95'), 626);
  w.data.venues[0].duration = 26;
  const v = restored(w);
  assert.equal(v.active, true);
  assert.equal(v.history[0].actualExit, 626);
  assert.equal(v.data.venues[0].duration, 26);
  assert.equal(solve(v.data, v.params, v.history).ticketIssue?.late, 1);
  assert.throws(() => applyParams(v, { ...v.params, budget: 101 }), /лимит/);
  assert.equal(v.params.start + v.params.budget, 695);
});
test('сохранение билета и отказ от него ведут к разным продолжениям', () => {
  const w = fromPreset('ticket-late');
  const kept = restored(w);
  assert.throws(
    () => applyParams(kept, { ...kept.params, ticket: false }),
    /билете/,
  );
  assert.equal(kept.params.ticket, true);
  assert.deepEqual(solve(kept.data, kept.params, kept.history).stops, []);
  const next = restored(withoutTicket(kept));
  assert.deepEqual(next.history, kept.history);
  assert.equal(next.waived, true);
  assert.equal(next.data.travel.C.B, 15);
  const route = solve(next.data, next.params, next.history);
  assert.deepEqual(
    route.stops.map((s) => s.id),
    ['A'],
  );
  assert.equal(route.end, 656);
  assert.throws(() => withoutTicket(fromPreset('ticket-95')), /нет/);
});
test('переключение билета применяет направленные переходы образца', () => {
  const w = fresh();
  w.data.travel.A.B = 8;
  const next = applyParams(w, { ...w.params, ticket: true, budget: 95 });
  assert.equal(next.data.travel.C.B, 15);
  assert.equal(next.data.travel.B.A, 10);
  assert.equal(next.data.travel.A.B, 8);
  assert.equal(w.data.travel.C.B, 5);
});
test('новая загрузка пресета независима и защищена от повреждённой истории', () => {
  const w = fromPreset('exit-1029'),
    again = fromPreset('exit-1029');
  w.history[0].actualExit = 605;
  assert.throws(() => restored(w), /хронологию/);
  assert.equal(again.history[0].actualExit, 629);
  assert.deepEqual(fresh().history, []);
});

test('«Новая прогулка» снимает блокировку, возвращает эталон 10:00 · музыка · 60 и сохраняет правки карты', () => {
  // Активная прогулка с изменённым датасетом: аудиоархив C закрывается позже.
  const edited = fresh();
  edited.data = {
    ...edited.data,
    venues: edited.data.venues.map((v) => (v.id === 'C' ? { ...v, closesAt: v.closesAt + 30 } : v)),
  };
  const first = solve(edited.data, edited.params).stops[0];
  const active = finishVisit(applyParams(edited, { ...edited.params, budget: 90 }), first.end);
  assert.equal(active.active, true);
  assert.throws(() => applyParams(active, { ...active.params, budget: 60 }), /зафиксированы/);
  const next = newWalk(active);
  assert.deepEqual(next.params, fresh().params);
  assert.equal(next.active, false);
  assert.deepEqual(next.history, []);
  assert.equal(next.waived, false);
  assert.equal(next.data.venues.find((v) => v.id === 'C')!.closesAt, edited.data.venues.find((v) => v.id === 'C')!.closesAt);
  // После сброса параметры снова меняются, и сохранение проходит проверку.
  assert.doesNotThrow(() => applyParams(next, { ...next.params, budget: 40 }));
  assert.deepEqual(restored(next), next);
});

test('«Новая прогулка» после демо билета возвращает эталонные переходы и расписание C → A', () => {
  const late = fromPreset('ticket-late');
  const next = newWalk(late);
  const base = fresh();
  assert.deepEqual(JSON.parse(JSON.stringify(next.data.travel)), JSON.parse(JSON.stringify(base.data.travel)));
  const r = solve(next.data, next.params, next.history);
  assert.deepEqual(r.stops.map((s) => [s.id, s.start, s.end]), [['C', 610, 625], ['A', 630, 655]]);
  assert.equal(next.params.start + next.params.budget - r.end, 5);
});
