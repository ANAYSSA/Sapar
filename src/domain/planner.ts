import { matchesInterest, selectedThemes } from './interests';
import type { Dataset, HistoryEntry, Params, Result, Stop, TicketIssue, Venue } from './types';
import { formatTime, validateDataset, validateHistory, validateParams } from './validation';

interface Candidate {
  stops: Stop[];
  count: number;
  end: number;
}

// Negative means a is preferable. Waiting time is deliberately absent.
export function compareRoutes(a: Candidate, b: Candidate): number {
  if (a.count !== b.count) return b.count - a.count;
  if (a.end !== b.end) return a.end - b.end;
  for (let i = 0; i < Math.min(a.stops.length, b.stops.length); i++) {
    const x = a.stops[i].id;
    const y = b.stops[i].id;
    if (x < y) return -1;
    if (x > y) return 1;
  }
  return a.stops.length - b.stops.length;
}

function schedule(data: Dataset, venue: Venue, from: string, time: number, isTicket: boolean): Stop {
  const travel = data.travel[from][venue.id];
  const arrival = time + travel;
  const start = isTicket ? data.ticket.start : Math.max(arrival, venue.opensAt);
  const end = isTicket ? data.ticket.end : start + venue.duration;
  return { id: venue.id, travel, arrival, wait: Math.max(0, start - arrival), start, end, isTicket };
}

function stopFailure(venue: Venue, stop: Stop, deadline: number): string | undefined {
  if (!venue.available) return 'площадка недоступна.';
  if (stop.isTicket && stop.arrival > stop.start) {
    return `прибытие в ${formatTime(stop.arrival)}, сеанс в ${formatTime(stop.start)}. Опоздание на ${stop.arrival - stop.start} мин.`;
  }
  if (stop.start < venue.opensAt) return `сеанс начинается до открытия в ${formatTime(venue.opensAt)}.`;
  if (stop.end > venue.closesAt) {
    return `окончание в ${formatTime(stop.end)}, закрытие в ${formatTime(venue.closesAt)}. Не хватает ${stop.end - venue.closesAt} мин до закрытия.`;
  }
  if (stop.end > deadline) {
    return `окончание в ${formatTime(stop.end)}, лимит прогулки ${formatTime(deadline)}. Не хватает ${stop.end - deadline} мин.`;
  }
}

interface Approach {
  from: string;
  depart: number;
  travel: number;
  arrival: number;
}

function ticketProblem(venue: Venue, data: Dataset, deadline: number, best: Approach, alreadyVisited: boolean): TicketIssue {
  const { arrival, travel, from, depart } = best;
  const late = Math.max(0, arrival - data.ticket.start);
  let reason: string;
  if (alreadyVisited) reason = `${venue.id} уже посещена без сеанса. Повторный визит невозможен.`;
  else if (!venue.available) reason = `Площадка ${venue.id} недоступна для сеанса.`;
  else if (data.ticket.start < venue.opensAt || data.ticket.end > venue.closesAt) {
    reason = `Сеанс ${formatTime(data.ticket.start)}–${formatTime(data.ticket.end)} выходит за часы работы ${formatTime(venue.opensAt)}–${formatTime(venue.closesAt)}.`;
  } else if (late > 0) {
    reason = `${from} → ${venue.id}: выход ${formatTime(depart)} + ${travel} мин = ${formatTime(arrival)}. Сеанс в ${formatTime(data.ticket.start)}, опоздание на ${late} мин.`;
  } else {
    reason = `Сеанс заканчивается в ${formatTime(data.ticket.end)}, лимит прогулки ${formatTime(deadline)}. Не хватает ${data.ticket.end - deadline} мин.`;
  }
  return { reason, arrival, late };
}

export function solve(input: Dataset, request: Params, past: readonly HistoryEntry[] = []): Result {
  const data = validateDataset(input);
  const params = validateParams(request);
  const history = validateHistory(past, data, params);
  const last = history[history.length - 1];
  const origin = last?.id ?? 'S';
  const now = last?.actualExit ?? params.start;
  const deadline = params.start + params.budget;
  const ticketVenue = data.venues.find(v => v.id === data.ticket.venueId)!;
  const pending = params.ticket && !history.some(s => s.id === ticketVenue.id && s.isTicket);
  const alreadyVisited = new Set(history.map(s => s.id));
  const visited = new Set(alreadyVisited);
  const current: Stop[] = [];
  const possible = new Set<string>();
  let best: Candidate = { stops: [], count: -1, end: now };
  const direct = origin === ticketVenue.id ? 0 : data.travel[origin][ticketVenue.id];
  let earliest: Approach = { from: origin, depart: now, travel: direct, arrival: now + direct };

  function search(from: string, time: number, needsTicket: boolean, count: number) {
    if (!needsTicket) {
      for (const stop of current) possible.add(stop.id);
      const candidate = { count, end: time, stops: current };
      if (compareRoutes(candidate, best) < 0) best = { ...candidate, stops: [...current] };
    }
    for (const venue of data.venues) {
      if (visited.has(venue.id)) continue;
      const isTicket = needsTicket && venue.id === ticketVenue.id;
      if (!isTicket && !matchesInterest(params, venue.theme)) continue;
      const stop = schedule(data, venue, from, time, isTicket);
      if (isTicket && stop.arrival < earliest.arrival) {
        earliest = { from, depart: time, travel: stop.travel, arrival: stop.arrival };
      }
      if (stopFailure(venue, stop, deadline)) continue;
      visited.add(venue.id);
      current.push(stop);
      search(venue.id, stop.end, needsTicket && !isTicket, count + (isTicket ? 0 : 1));
      current.pop();
      visited.delete(venue.id);
    }
  }
  search(origin, now, pending, 0);

  const feasible = best.count >= 0;
  const ticketIssue = feasible ? undefined : ticketProblem(ticketVenue, data, deadline, earliest, alreadyVisited.has(ticketVenue.id));
  const reasons: Record<string, string> = Object.create(null);
  const finalPosition = best.stops[best.stops.length - 1]?.id ?? origin;
  for (const v of data.venues) {
    const included = best.stops.find(s => s.id === v.id);
    if (alreadyVisited.has(v.id)) reasons[v.id] = 'Завершённый визит сохранён в истории.';
    else if (included) reasons[v.id] = included.isTicket ? 'Обязательное посещение по билету.' : 'Подходит по интересу и входит в выбранный маршрут.';
    else if (ticketIssue && v.id === ticketVenue.id) reasons[v.id] = ticketIssue.reason;
    else if (!v.available) reasons[v.id] = `${v.id} исключена: площадка недоступна.`;
    else if (!matchesInterest(params, v.theme)) reasons[v.id] = `Другая тема — ${v.theme}. Выбран интерес «${selectedThemes(params).join(', ')}».`;
    else if (possible.has(v.id)) reasons[v.id] = 'Допустима в другом расписании. Выбран маршрут с лучшим значением по числу визитов, времени выхода и порядку ID.';
    else {
      const next = schedule(data, v, finalPosition, best.end, false);
      const failure = stopFailure(v, next, deadline);
      if (failure) {
        reasons[v.id] = `${v.id} исключена: после ${finalPosition} ${failure}`;
        const directStop = schedule(data, v, origin, now, false);
        if (directStop.wait > 0 && stopFailure(v, directStop, deadline)) {
          reasons[v.id] += ` Из ${origin} напрямую: ожидание до ${formatTime(directStop.start)}, выход в ${formatTime(directStop.end)}.`;
        }
      } else {
        reasons[v.id] = 'Этот визит не помещается в расписание с обязательным сеансом.';
      }
    }
  }
  return {
    feasible, stops: best.stops, count: Math.max(0, best.count), end: best.end,
    spent: best.end - params.start, slack: deadline - best.end,
    waiting: best.stops.reduce((sum, s) => sum + s.wait, 0), reasons, ticketIssue,
  };
}

export function completeVisit(data: Dataset, params: Params, history: readonly HistoryEntry[], actualExit: number): HistoryEntry[] {
  const next = solve(data, params, history).stops[0];
  if (!next) throw new Error('Визит: в оставшемся маршруте нет остановок для завершения.');
  if (!Number.isInteger(actualExit) || actualExit > 1440 || actualExit < next.end) {
    throw new Error(`Фактический выход из ${next.id}: укажите время от ${formatTime(next.end)} до 24:00, чтобы учесть полный визит.`);
  }
  return [...history, { ...next, actualExit }];
}
