import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseData, ticketData } from '../src/data';
import { solve, completeVisit, type Params } from '../src/domain';
import { reference } from '../experiments/oracle';

const initial: Params = {
  start: 600,
  budget: 95,
  interest: 'музыка',
  ticket: true,
};

test('живые правки старта, лимита, часов, одного направления и произвольного сеанса сверяются с независимым перебором', () => {
  let checked = 0;
  for (const start of [598, 600, 626])
    for (const budget of [23, 40, 65, 90, 95])
      for (const target of ['A', 'B', 'D'])
        for (const delta of [-2, 0, 5]) {
          const data = structuredClone(ticketData);
          data.ticket = {
            venueId: target,
            start: target === 'D' ? 670 : 640,
            end: target === 'D' ? 680 : 660,
          };
          data.travel.C.B += delta;
          data.venues[0].opensAt += delta;
          const p = {
            ...initial,
            start,
            budget,
            additionalInterests: target === 'D' ? ['история'] : [],
          };
          const fact = solve(data, p),
            independent = reference(data, p).result;
          assert.deepEqual(
            [fact.feasible, fact.count, fact.end, fact.waiting, fact.stops],
            [
              independent.feasible,
              independent.count,
              independent.end,
              independent.waiting,
              independent.stops,
            ],
          );
          assert.equal(data.travel.B.C, 5);
          checked++;
        }
  assert.equal(checked, 135);
});

test('каждая реальная минута выхода даёт независимое продолжение относительно исходного лимита', () => {
  for (let departure = 625; departure <= 634; departure++) {
    const p = { ...initial, budget: 60, ticket: false },
      history = completeVisit(baseData, p, [], departure);
    const result = solve(baseData, p, history);
    assert.deepEqual(
      history.map((s) => [s.id, s.actualExit]),
      [['C', departure]],
    );
    const expectedEnd = departure + 5 + 25;
    if (expectedEnd <= 660)
      assert.deepEqual(
        result.stops.map((s) => [s.id, s.end]),
        [['A', expectedEnd]],
      );
    else {
      assert.deepEqual(result.stops, []);
      assert.equal(result.end, departure);
    }
    const ticketHistory = completeVisit(ticketData, initial, [], departure);
    const ticket = solve(ticketData, initial, ticketHistory);
    assert.equal(ticket.feasible, departure === 625);
    if (departure > 625)
      assert.deepEqual(
        [ticket.ticketIssue?.arrival, ticket.ticketIssue?.late],
        [departure + 15, departure - 625],
      );
    assert.equal(ticketHistory.length, 1);
  }
});
