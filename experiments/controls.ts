import { deepStrictEqual, equal } from 'node:assert';
import { baseData, ticketData } from '../src/data';
import { completeVisit, solve, validateDataset } from '../src/domain';
import type { Dataset, HistoryEntry } from '../src/domain/types';
import { heuristic } from './heuristics';
import { ids, modeNames } from './analyze';
import { reference } from './oracle';

type Timing = [id: string, arrival: number, start: number, end: number];

export function controls() {
  const common = { start: 600, budget: 60, interest: 'музыка', ticket: false };
  const ticket = { ...common, budget: 95, ticket: true };
  const oneC = validateDataset({
    ...baseData,
    venues: baseData.venues.filter((v) => v.id === 'C'),
    ticket: { ...baseData.ticket, venueId: 'C' },
  });
  function run(
    label: string,
    data: Dataset,
    p: typeof common,
    expected: Timing[],
    exit?: number,
    waive = false,
  ) {
    let history: HistoryEntry[] = [];
    if (exit !== undefined) history = completeVisit(data, p, [], exit);
    const params = waive ? { ...p, ticket: false } : p;
    const result = solve(data, params, history);
    const actual: Timing[] = result.stops.map((s) => [s.id, s.arrival, s.start, s.end]);
    deepStrictEqual(actual, expected);
    return { label, params, history, expected, actual, result };
  }
  const official = [
    run('Музыка · 60 мин', baseData, common, [
      ['C', 610, 610, 625],
      ['A', 630, 630, 655],
    ]),
    run('Музыка · 40 мин', baseData, { ...common, budget: 40 }, [['C', 610, 610, 625]]),
    run('Старт 10:35', baseData, { ...common, start: 635 }, [['A', 645, 645, 670]]),
    run('После C в 10:29', baseData, common, [['A', 634, 634, 659]], 629),
    run('После C в 10:31', baseData, common, [], 631),
    run('Билет · 95 мин', ticketData, ticket, [
      ['C', 610, 610, 625],
      ['B', 640, 640, 660],
      ['A', 670, 670, 695],
    ]),
    run('Билет · 90 мин', ticketData, { ...ticket, budget: 90 }, [
      ['C', 610, 610, 625],
      ['B', 640, 640, 660],
    ]),
    run('Билет · после C в 10:26', ticketData, ticket, [], 626),
    run('После согласия гостя', ticketData, ticket, [['A', 631, 631, 656]], 626, true),
    run('Обе границы · одна C', oneC, { ...common, start: 620, budget: 25 }, [['C', 630, 630, 645]]),
  ];
  equal(official[7].result.feasible, false);
  equal(official[7].result.ticketIssue?.arrival, 641);
  equal(official[7].result.ticketIssue?.late, 1);
  for (const row of official.filter((_, i) => i !== 7)) equal(row.result.feasible, true);
  deepStrictEqual(official[7].history, official[8].history);
  const baseline = [
    { label: 'Официальный пример · 60 мин', data: baseData, p: common },
    { label: 'Официальный пример · 40 мин', data: baseData, p: { ...common, budget: 40 } },
    { label: 'Официальный пример · 10:35', data: baseData, p: { ...common, start: 635 } },
    { label: 'Одна C · две границы', data: oneC, p: { ...common, start: 620, budget: 25 } },
  ].flatMap(({ label, data, p }) => {
    const expected = reference(data, p).result;
    return modeNames
      .filter((mode) => mode !== 'B')
      .map((mode) => {
        const result = mode === 'A' ? heuristic(mode, data, p) : solve(data, p);
        if (mode === 'C') deepStrictEqual(ids(result), ids(expected));
        return {
          label,
          mode,
          params: p,
          ids: ids(result),
          count: result.count,
          waiting: result.waiting,
          end: result.end,
        };
      });
  });
  return { baseline, official };
}
