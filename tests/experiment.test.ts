import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solve } from '../src/domain';
import { heuristic } from '../experiments/heuristics';
import { matchesOptimum, reference, replay } from '../experiments/oracle';
import { makeScenarios } from '../experiments/scenarios';

const cases = makeScenarios();
test('12 independent inputs change exactly one directed edge or only both session boundaries', () => {
  assert.equal(cases.length, 12);
  for (let i = 0; i < cases.length; i += 3) {
    const [base, edge, early] = cases.slice(i, i + 3);
    assert.ok(base.data.venues.length >= 5 && base.data.venues.length <= 7);
    const [from, to] = edge.changed!.split(' → ');
    const expectedEdge = structuredClone(base.data.travel);
    expectedEdge[from][to] += 5;
    // Validation returns prototype-free dictionaries to safely support arbitrary IDs.
    assert.equal(JSON.stringify(edge.data.travel), JSON.stringify(expectedEdge));
    assert.deepEqual(edge.data.ticket, base.data.ticket);
    assert.deepEqual(early.data.travel, base.data.travel);
    assert.equal(early.data.ticket.start, base.data.ticket.start - 5);
    assert.equal(early.data.ticket.end, base.data.ticket.end - 5);
    for (const other of [edge, early]) {
      assert.deepEqual(other.params, base.params);
      assert.deepEqual(other.data.venues, base.data.venues);
    }
  }
});

for (const s of cases) {
  test(s.id + ' • independent replay checks all reported timestamps and the exact optimum', () => {
    const oracle = reference(s.data, s.params);
    const exact = solve(s.data, s.params);
    assert.equal(exact.feasible, oracle.result.feasible);
    if (exact.feasible) assert.ok(matchesOptimum(exact, oracle.result));
    else {
      assert.equal(exact.ticketIssue?.arrival, oracle.earliestTicketArrival);
      assert.equal(exact.ticketIssue?.late, oracle.result.ticketIssue?.late);
    }
    for (const result of [exact, heuristic('A', s.data, s.params), heuristic('B', s.data, s.params)]) {
      if (!result.feasible) continue;
      const replayed = replay(
        s.data,
        s.params,
        result.stops.map((x) => x.id),
      );
      assert.ok(replayed);
      assert.deepEqual(replayed.stops, result.stops);
      assert.equal(replayed.count, result.count);
      assert.equal(replayed.waiting, result.waiting);
      assert.equal(replayed.end, result.end);
    }
  });
}

test('oracle rejects a missing ticket, a duplicate and an expired visit; closing boundary is inclusive', () => {
  const { data, params } = cases[0];
  assert.equal(replay(data, params, ['A']), null);
  assert.equal(replay(data, params, ['B', 'B', 'T']), null);
  assert.equal(replay(data, params, ['A', 'B', 'T']), null);
  assert.equal(replay(data, params, ['D', 'T']), null);
  const route = replay(data, params, ['B', 'A', 'T', 'C']);
  assert.equal(route?.end, data.venues.find((v) => v.id === 'C')!.closesAt);
  assert.equal(route?.waiting, 8);
});

test('a plausible one-step heuristic can miss a reachable ticket through two full visits', () => {
  const s = cases.find((x) => x.id === '03-crossing-base')!;
  const { result, earliestTicketArrival } = reference(s.data, s.params);
  assert.equal(earliestTicketArrival, 616);
  assert.equal(result.feasible, true);
  assert.deepEqual(
    result.stops.map((x) => x.id),
    ['A', 'B', 'T', 'C'],
  );
  for (const mode of ['A', 'B'] as const) {
    const actual = heuristic(mode, s.data, s.params);
    assert.equal(actual.feasible, false);
    assert.equal(actual.ticketIssue?.arrival, 629);
    assert.equal(matchesOptimum(actual, result), false);
  }
});

test('waiting is measured but cannot override the lexical tie-break', () => {
  const s = cases.find((x) => x.id === '02-archive-base')!;
  const expected = reference(s.data, s.params).result;
  const greedy = heuristic('B', s.data, s.params);
  assert.equal(expected.count, greedy.count);
  assert.equal(expected.end, greedy.end);
  assert.ok(expected.waiting > greedy.waiting);
  assert.ok(expected.stops[0].id < greedy.stops[0].id);
  assert.equal(matchesOptimum(greedy, expected), false);
});
