// The reference imports only the data contract. It enumerates all ordered subsets first,
// including wrong-theme and impossible orders; timing is checked by a separate replay.
import type { Dataset, Params, Stop, TicketIssue } from '../src/domain/types';

export interface Outcome {
  feasible: boolean;
  stops: Stop[];
  count: number;
  end: number;
  waiting: number;
  ticketIssue?: TicketIssue;
}

function* orders(remaining: string[], prefix: string[] = []): Generator<string[]> {
  yield prefix;
  for (const next of remaining) {
    yield* orders(
      remaining.filter((id) => id !== next),
      [...prefix, next],
    );
  }
}

export function replay(data: Dataset, p: Params, ids: string[], requireTicket = p.ticket): Outcome | null {
  const visited = new Set<string>();
  const stops: Stop[] = [];
  const deadline = p.start + p.budget;
  let time = p.start;
  let waiting = 0;
  let from = 'S';
  let hasTicket = false;

  for (const id of ids) {
    const v = data.venues.find((venue) => venue.id === id);
    if (!v || !v.available || visited.has(id)) return null;
    visited.add(id);
    const travel = data.travel[from]?.[id];
    if (!Number.isInteger(travel) || travel < 0) return null;
    const arrival = time + travel;
    const isTicket = p.ticket && id === data.ticket.venueId;
    let start: number;
    let end: number;
    if (isTicket) {
      start = data.ticket.start;
      end = data.ticket.end;
      if (arrival > start || start < v.opensAt) return null;
      hasTicket = true;
    } else {
      if (![p.interest, ...(p.additionalInterests ?? [])].includes(v.theme)) return null;
      start = Math.max(v.opensAt, arrival);
      end = start + v.duration;
    }
    if (end > v.closesAt || end > deadline) return null;
    const wait = start - arrival;
    stops.push({ id, travel, arrival, start, end, wait, isTicket });
    waiting += wait;
    from = id;
    time = end;
  }

  if (requireTicket && !hasTicket) return null;
  return { feasible: true, stops, count: stops.length - Number(hasTicket), end: time, waiting };
}

function firstByRules(left: Outcome, right: Outcome): number {
  const countOrEnd = right.count - left.count || left.end - right.end;
  if (countOrEnd) return countOrEnd;
  for (let i = 0; i < left.stops.length; i++) {
    const a = left.stops[i].id;
    const b = right.stops[i].id;
    if (a !== b) return a < b ? -1 : 1;
  }
  return 0;
}

export function reference(
  data: Dataset,
  p: Params,
): { result: Outcome; earliestTicketArrival: number | null } {
  const valid: Outcome[] = [];
  let earliest = Infinity;
  for (const ids of orders(data.venues.map((v) => v.id))) {
    const candidate = replay(data, p, ids, false);
    if (!candidate) continue;
    const attends = candidate.stops.some((stop) => stop.isTicket);
    if (!p.ticket || attends) valid.push(candidate);
    if (p.ticket && !attends) {
      const last = ids.at(-1) ?? 'S';
      earliest = Math.min(earliest, candidate.end + data.travel[last][data.ticket.venueId]);
    }
  }
  valid.sort(firstByRules);
  const earliestTicketArrival = p.ticket ? earliest : null;
  if (valid.length) return { result: valid[0], earliestTicketArrival };
  const session = data.ticket;
  const venue = data.venues.find((v) => v.id === session.venueId)!;
  const late = Math.max(0, earliest - session.start);
  let reason = 'опоздание к началу сеанса';
  if (!venue.available) reason = 'площадка недоступна';
  else if (session.start < venue.opensAt || session.end > venue.closesAt) reason = 'сеанс вне часов работы';
  else if (session.end > p.start + p.budget) reason = 'конец сеанса позже лимита прогулки';
  return {
    result: {
      feasible: false,
      stops: [],
      count: 0,
      end: p.start,
      waiting: 0,
      ticketIssue: { reason, arrival: earliest, late },
    },
    earliestTicketArrival,
  };
}

export function matchesOptimum(actual: Outcome, expected: Outcome) {
  return (
    actual.feasible &&
    expected.feasible &&
    actual.count === expected.count &&
    actual.end === expected.end &&
    actual.stops.length === expected.stops.length &&
    actual.stops.every((stop, i) => stop.id === expected.stops[i].id)
  );
}
