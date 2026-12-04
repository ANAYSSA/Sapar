import assert from 'node:assert/strict';
import test from 'node:test';
import { applyWalkDraft, draftOf } from '../src/state/plan-draft';
import { fresh, fromPreset } from '../src/state/model';
import { solve } from '../src/domain';

test('manual budget accepts inclusive case bounds and arbitrary whole minutes', () => {
  const w = fresh(),
    d = draftOf(w);
  for (const minutes of [15, 37, 40, 60, 90, 95, 480])
    assert.equal(
      applyWalkDraft(w, { ...d, budget: String(minutes) }).params.budget,
      minutes,
    );
  for (const bad of ['14', '481', '1.4', '', '-5', '0x20'])
    assert.throws(() => applyWalkDraft(w, { ...d, budget: bad }), /15.+480/);
  assert.equal(w.params.budget, 60);
});
test('ticket site and duration are editable independently of the chosen themes', () => {
  const w = fresh(),
    d = draftOf(w);
  const next = applyWalkDraft(w, {
    ...d,
    ticket: true,
    venue: 'D',
    sessionStart: '11:00',
    sessionEnd: '11:20',
    budget: '95',
  });
  assert.deepEqual(next.data.ticket, { venueId: 'D', start: 660, end: 680 });
  const result = solve(next.data, next.params);
  assert.ok(
    result.feasible &&
      result.stops.some((s) => s.id === 'D' && s.isTicket && s.start === 660),
  );
  assert.throws(
    () =>
      applyWalkDraft(w, {
        ...d,
        ticket: true,
        sessionStart: '10:59',
        sessionEnd: '10:58',
      }),
    /Конец сеанса/,
  );
  assert.throws(
    () => applyWalkDraft(w, { ...d, ticket: true, sessionStart: '26:05' }),
    /Начало сеанса/,
  );
  assert.equal(w.data.ticket.venueId, 'B');
});
test('edited interests match any selected theme while active walk keeps its deadline', () => {
  const w = fresh(),
    d = draftOf(w);
  const next = applyWalkDraft(w, { ...d, interests: ['ремёсла', 'музыка'] });
  assert.deepEqual(next.params.additionalInterests, ['музыка']);
  assert.throws(() => applyWalkDraft(w, { ...d, interests: [] }), /Выберите/);
  const late = fromPreset('ticket-late'),
    original = draftOf(late);
  assert.throws(
    () => applyWalkDraft(late, { ...original, budget: '130' }),
    /зафиксированы/,
  );
  assert.throws(
    () => applyWalkDraft(late, { ...original, ticket: false }),
    /билете/,
  );
  assert.equal(late.history[0].actualExit, 626);
});
