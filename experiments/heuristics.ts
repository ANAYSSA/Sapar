import type { Dataset, Params, Stop, Venue } from '../src/domain/types';
import type { Outcome } from './oracle';

export type Heuristic = 'A' | 'B';

export function heuristic(mode: Heuristic, data: Dataset, p: Params): Outcome {
  const deadline = p.start + p.budget;
  const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const extras = data.venues
    .filter((v) => v.available && (v.theme === p.interest || p.additionalInterests?.includes(v.theme)) && (!p.ticket || v.id !== data.ticket.venueId))
    .sort(byId);
  const stops: Stop[] = [];
  const seen = new Set<string>();
  let cursor = 0;
  let time = p.start;
  let from = 'S';
  let owesTicket = p.ticket;

  function visit(v: Venue): Stop | null {
    const travel = data.travel[from][v.id];
    const arrival = time + travel;
    const start = Math.max(arrival, v.opensAt);
    const end = start + v.duration;
    if (end > v.closesAt || end > deadline) return null;
    // The heuristic's look-ahead is deliberately limited to a direct edge.
    if (owesTicket && end + data.travel[v.id][data.ticket.venueId] > data.ticket.start) return null;
    return { id: v.id, travel, arrival, start, end, wait: start - arrival, isTicket: false };
  }

  function add(stop: Stop) {
    stops.push(stop);
    seen.add(stop.id);
    time = stop.end;
    from = stop.id;
  }

  while (true) {
    const remaining = mode === 'A' ? extras.slice(cursor) : extras.filter((v) => !seen.has(v.id));
    const options = remaining.map(visit).filter((s): s is Stop => s !== null);
    if (mode === 'B') options.sort((a, b) => a.end - b.end || byId(a, b));
    if (options.length) {
      const next = options[0];
      add(next);
      if (mode === 'A') cursor = extras.findIndex((v) => v.id === next.id) + 1;
      continue;
    }
    if (!owesTicket) break;
    const t = data.ticket;
    const v = data.venues.find((v) => v.id === t.venueId)!;
    const travel = data.travel[from][v.id];
    const arrival = time + travel;
    let reason = '';
    if (!v.available) reason = 'площадка недоступна';
    else if (t.start < v.opensAt || t.end > v.closesAt) reason = 'сеанс вне часов работы';
    else if (t.end > deadline) reason = 'сеанс заканчивается позже лимита прогулки';
    else if (arrival > t.start) reason = 'прямой переход на сеанс даёт опоздание';
    if (reason) {
      return {
        feasible: false,
        stops: [],
        count: 0,
        end: p.start,
        waiting: 0,
        ticketIssue: { reason, arrival, late: Math.max(0, arrival - t.start) },
      };
    }
    add({ id: v.id, travel, arrival, start: t.start, end: t.end, wait: t.start - arrival, isTicket: true });
    owesTicket = false;
  }
  return {
    feasible: true,
    stops,
    end: time,
    count: stops.filter((s) => !s.isTicket).length,
    waiting: stops.reduce((sum, s) => sum + s.wait, 0),
  };
}
