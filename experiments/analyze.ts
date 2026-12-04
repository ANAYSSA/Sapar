import { solve } from '../src/domain';
import { heuristic } from './heuristics';
import { reference, replay, matchesOptimum, type Outcome } from './oracle';
import { makeScenarios } from './scenarios';

export const modeNames = ['A', 'B', 'C'] as const;
export type Mode = (typeof modeNames)[number];
export const ids = (r: Outcome) => r.stops.map((s) => s.id);

function ensure(condition: unknown, label = 'Schedule replay mismatch'): asserts condition {
  if (!condition) throw new Error(label);
}

function measurements(run: () => Outcome) {
  // Exclude I/O, oracle, serialization and replay from every measurement.
  let outcome = run();
  const samples: number[] = [];
  for (let i = 0; i < 31; i++) {
    const start = performance.now();
    outcome = run();
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  return { outcome, runtimeMs: Number(samples[15].toFixed(6)) };
}

export function analyze() {
  const inputs = makeScenarios();
  const expected = inputs.map((s) => ({ id: s.id, ...reference(s.data, s.params) }));
  const rows = inputs.flatMap((s, i) =>
    modeNames.map((mode) => {
      const oracle = expected[i];
      const ref = oracle.result;
      const { outcome: actual, runtimeMs } = measurements(() =>
        mode === 'C' ? solve(s.data, s.params) : heuristic(mode, s.data, s.params),
      );
      if (actual.feasible) {
        const timed = replay(s.data, s.params, ids(actual));
        ensure(timed, s.id + ' ' + mode + ': расписание нарушает условие');
        ensure(actual.stops.length === timed.stops.length && actual.stops.every((stop, index) => {
          const t = timed.stops[index];
          return stop.id === t.id && stop.arrival === t.arrival && stop.travel === t.travel && stop.wait === t.wait
            && stop.start === t.start && stop.end === t.end && stop.isTicket === t.isTicket;
        }));
        ensure(actual.count === timed.count);
        ensure(actual.end === timed.end);
        ensure(actual.waiting === timed.waiting);
      } else {
        ensure(actual.ticketIssue);
        ensure(actual.stops.length === 0);
      }
      const correct = actual.feasible === ref.feasible;
      const optimal = matchesOptimum(actual, ref);
      if (mode === 'C') {
        ensure(correct && (!ref.feasible || optimal), s.id + ': расхождение с эталоном');
        if (!ref.feasible) {
          ensure(actual.ticketIssue?.arrival === oracle.earliestTicketArrival);
          ensure(actual.ticketIssue?.late === ref.ticketIssue?.late);
        }
      }
      return {
        id: s.id,
        scenario: s.label,
        mode,
        expectedFeasible: ref.feasible,
        expectedIds: ids(ref),
        expectedCount: ref.feasible ? ref.count : null,
        expectedEnd: ref.feasible ? ref.end : null,
        expectedWaiting: ref.feasible ? ref.waiting : null,
        expectedIssue: ref.ticketIssue ?? null,
        earliestTicketArrival: oracle.earliestTicketArrival,
        feasible: actual.feasible,
        ids: ids(actual),
        visits: actual.feasible ? actual.stops.length : null,
        count: actual.feasible ? actual.count : null,
        end: actual.feasible ? actual.end : null,
        waiting: actual.feasible ? actual.waiting : null,
        arrival: actual.ticketIssue?.arrival ?? null,
        late: actual.ticketIssue?.late ?? null,
        reason: actual.ticketIssue?.reason ?? null,
        reachabilityCorrect: correct,
        optimal: ref.feasible ? optimal : null,
        runtimeMs,
        stops: actual.stops,
      };
    }),
  );
  const feasibleCount = expected.filter((e) => e.result.feasible).length;
  const modes = modeNames.map((mode) => ({
    mode,
    reachabilityCorrect: rows.filter((r) => r.mode === mode && r.reachabilityCorrect).length,
    optimal: rows.filter((r) => r.mode === mode && r.optimal).length,
  }));
  return { inputs, expected, rows, feasibleCount, modes };
}
