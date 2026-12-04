import { leg, networkLocation, walkingMinutes } from './model';
import type {
  RealDay,
  RealInput,
  RealPlan,
  RealPoint,
  RealReason,
  RealStop,
  RealTravel,
  RealVenue,
  RealWindow,
} from './real-types';
export type * from './real-types';

type Field = keyof RealInput | 'catalog';
export class RealInputError extends Error {
  constructor(
    public readonly field: Field,
    message: string,
  ) {
    super(message);
  }
}

function weekday(date: string): number {
  // UTC is used only as a Gregorian calendar. No device time zone or current clock.
  const stamp = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(date + 'T12:00:00Z')
    : null;
  if (
    !stamp ||
    !Number.isFinite(stamp.getTime()) ||
    stamp.toISOString().slice(0, 10) !== date
  )
    throw new RealInputError('date', 'Укажите действительную дату прогулки.');
  return (stamp.getUTCDay() + 6) % 7;
}

function coordinate(point: RealPoint | null | undefined): boolean {
  return (
    !!point &&
    Number.isFinite(point.lat) &&
    Math.abs(point.lat) <= 90 &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lng) <= 180
  );
}
function integer(
  value: unknown,
  lower: number,
  upper: number,
): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= lower &&
    value <= upper
  );
}

export function validateRealInput(
  input: RealInput,
  venues: readonly RealVenue[],
): void {
  weekday(input.date);
  if (input.date < '2026-01-01' || input.date > '2028-12-31')
    throw new RealInputError(
      'date',
      'Данные календаря доступны с 01.01.2026 по 31.12.2028.',
    );
  if (!coordinate(input.origin))
    throw new RealInputError(
      'origin',
      'Выберите точку старта с действительными координатами.',
    );
  if (!integer(input.start, 0, 1439))
    throw new RealInputError(
      'start',
      'Укажите время начала от 00:00 до 23:59.',
    );
  if (!integer(input.budget, 15, 480) || input.start + input.budget > 1440)
    throw new RealInputError(
      'budget',
      'Укажите 15–480 целых минут в пределах выбранной даты.',
    );
  const tags = new Set(venues.flatMap((v) => v.tags));
  if (
    !Array.isArray(input.tags) ||
    !input.tags.length ||
    input.tags.some((tag) => !tags.has(tag))
  )
    throw new RealInputError(
      'tags',
      'Выберите хотя бы один интерес из каталога.',
    );
  const s = input.session;
  if (
    s &&
    (!venues.some((v) => v.id === s.venueId) ||
      !integer(s.start, 0, 1439) ||
      !integer(s.end, 1, 1440) ||
      s.start >= s.end ||
      (s.date !== undefined && s.date !== input.date))
  )
    throw new RealInputError(
      'session',
      'Выберите место и задайте начало и конец сеанса на дату прогулки.',
    );
}

function verifiedDay(day: unknown): RealDay {
  if (!Array.isArray(day)) return null;
  const result: RealWindow[] = [];
  for (const window of day) {
    if (
      !Array.isArray(window) ||
      window.length !== 2 ||
      !integer(window[0], 0, 1439) ||
      !integer(window[1], 1, 1440) ||
      window[0] >= window[1]
    )
      return null;
    result.push([window[0], window[1]]);
  }
  // Touching intervals are one continuous public opening; an actual break splits them.
  result.sort((a, b) => a[0] - b[0]);
  const merged: RealWindow[] = [];
  for (const next of result) {
    const previous = merged[merged.length - 1];
    if (previous && previous[1] >= next[0])
      previous[1] = Math.max(previous[1], next[1]);
    else merged.push(next);
  }
  return merged;
}
export function realWindows(venue: RealVenue, date: string): RealDay {
  const day = weekday(date),
    hours = venue.hours;
  if (
    !hours ||
    (hours.lastAdmission != null && !integer(hours.lastAdmission, 0, 1440))
  )
    return null;
  if (
    hours.special &&
    Object.prototype.hasOwnProperty.call(hours.special, date)
  )
    return verifiedDay(hours.special[date]);
  return Array.isArray(hours.week) && hours.week.length === 7
    ? verifiedDay(hours.week[day])
    : null;
}

const radians = (d: number) => (d * Math.PI) / 180;
function directMeters(a: RealPoint, b: RealPoint): number {
  const h =
    Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) *
      Math.cos(radians(b.lat)) *
      Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.sqrt(Math.min(1, h))));
}
function mapped(point: RealPoint): boolean {
  const record = point.id ? networkLocation(point.id) : undefined;
  return (
    !!record && directMeters(point, { lat: record.lat, lng: record.lon }) <= 15
  );
}
export function estimateTravel(from: RealPoint, to: RealPoint): RealTravel {
  if (!coordinate(from) || !coordinate(to))
    throw new RealInputError('origin', 'Некорректные координаты перехода.');
  const straight = directMeters(from, to);
  if (straight === 0) return { method: 'same', meters: 0, minutes: 0 };
  const path =
    from.id && to.id && from.id !== to.id && mapped(from) && mapped(to)
      ? leg(from.id, to.id)
      : undefined;
  const meters = path?.meters ?? straight;
  return {
    method: path ? 'osm' : 'straight',
    meters,
    minutes: walkingMinutes(meters),
  };
}

type Slot = {
  venue: RealVenue;
  windows: RealDay;
  isTicket: boolean;
  index: number;
};
type Attempt = RealStop | RealReason;
function attempt(
  slot: Slot,
  prevExit: number,
  travel: RealTravel,
  input: RealInput,
): Attempt {
  const { venue: v, windows, isTicket } = slot;
  const arrival = prevExit + travel.minutes,
    deadline = input.start + input.budget;
  const session = isTicket ? input.session : null;
  if (v.access_type === 'ticketed_session' && !session)
    return { code: 'session-required' };
  // A guest-entered performance supplies its own attendance window. Never substitute box-office hours.
  if (session && arrival > session.start)
    return {
      code: 'ticket-late',
      arrival,
      limit: session.start,
      minutes: arrival - session.start,
    };
  const day =
    session && v.access_type === 'ticketed_session'
      ? [[session.start, session.end] as RealWindow]
      : windows;
  if (!day) return { code: 'unverified' };
  if (!day.length) return { code: 'closed' };
  const admission =
    v.access_type === 'ticketed_session' ? null : v.hours?.lastAdmission;
  let missed: RealReason | undefined;
  for (const [open, close] of day) {
    const start = session?.start ?? Math.max(open, arrival);
    const end = session?.end ?? start + v.typical_visit_minutes;
    if (start < open || open > deadline)
      return { code: 'not-open', arrival, end, limit: open };
    if (end > close) {
      missed = {
        code: 'closing',
        arrival,
        end,
        limit: close,
        minutes: end - close,
      };
      continue;
    }
    if (admission != null && end > admission)
      return {
        code: 'last-admission',
        arrival,
        end,
        limit: admission,
        minutes: end - admission,
      };
    if (end > deadline)
      return {
        code: 'budget',
        arrival,
        end,
        limit: deadline,
        minutes: end - deadline,
      };
    return {
      id: v.id,
      travel,
      arrival,
      wait: start - arrival,
      start,
      end,
      isTicket,
      window: [open, close],
    };
  }
  return missed ?? { code: 'closed' };
}

function lex(a: readonly RealStop[], b: readonly RealStop[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i].id !== b[i].id) return a[i].id < b[i].id ? -1 : 1;
  }
  return a.length - b.length;
}
interface Prefix {
  stops: RealStop[];
  end: number;
  taken: bigint;
  last: number;
  hasSession: boolean;
}
const BEAM_WIDTH = 64;
const EXACT_CANDIDATES = 8;

export function planReal(
  venues: readonly RealVenue[],
  input: RealInput,
): RealPlan {
  validateRealInput(input, venues);
  if (
    venues.some(
      (v) => !coordinate(v) || !integer(v.typical_visit_minutes, 1, 1440),
    ) ||
    new Set(venues.map((v) => v.id)).size !== venues.length
  )
    throw new RealInputError(
      'catalog',
      'Проверьте координаты, ID и длительность визита в каталоге.',
    );
  const slots: Slot[] = [],
    tags = new Set(input.tags);
  const reasons: Record<string, RealReason> = Object.create(null);
  const sessionId = input.session?.venueId;
  for (const v of [...venues].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  )) {
    const isTicket = v.id === sessionId;
    const windows = realWindows(v, input.date);
    if (!isTicket && !v.tags.some((tag) => tags.has(tag)))
      reasons[v.id] = { code: 'theme' };
    else if (!isTicket && v.access_type === 'ticketed_session')
      reasons[v.id] = { code: 'session-required' };
    else if (!(isTicket && v.access_type === 'ticketed_session') && !windows)
      reasons[v.id] = { code: 'unverified' };
    else if (
      !(isTicket && v.access_type === 'ticketed_session') &&
      !windows?.length
    )
      reasons[v.id] = { code: 'closed' };
    else slots.push({ venue: v, isTicket, windows, index: slots.length });
  }
  const originIndex = slots.length;
  const paths = [...slots.map((s) => s.venue), input.origin].map((from) =>
    slots.map((s) => estimateTravel(from, s.venue)),
  );
  const initial: Prefix = {
    stops: [],
    end: input.start,
    taken: 0n,
    last: originIndex,
    hasSession: false,
  };
  let frontier = [initial],
    best: Prefix | undefined = sessionId ? undefined : initial,
    limited = false;
  const possible = new Set<string>(),
    inclusions = new Set<string>();
  const earliest: Record<string, RealReason> = Object.create(null);
  let earliestTicket: RealReason | undefined;
  while (frontier.length) {
    const next: Prefix[] = [];
    for (const prefix of frontier)
      for (const slot of slots) {
        const bit = 1n << BigInt(slot.index);
        if ((prefix.taken & bit) !== 0n) continue;
        const stop = attempt(
          slot,
          prefix.end,
          paths[prefix.last][slot.index],
          input,
        );
        if (!('id' in stop)) {
          if (
            !earliest[slot.venue.id] ||
            (stop.arrival ?? Infinity) <
              (earliest[slot.venue.id].arrival ?? Infinity)
          )
            earliest[slot.venue.id] = stop;
          if (
            slot.isTicket &&
            (!earliestTicket ||
              (stop.arrival ?? Infinity) < (earliestTicket.arrival ?? Infinity))
          )
            earliestTicket = stop;
          continue;
        }
        possible.add(stop.id);
        const child: Prefix = {
          stops: [...prefix.stops, stop],
          end: stop.end,
          taken: prefix.taken | bit,
          last: slot.index,
          hasSession: prefix.hasSession || stop.isTicket,
        };
        if (!sessionId || child.hasSession) {
          for (const visit of child.stops) inclusions.add(visit.id);
          if (
            !best ||
            child.stops.length > best.stops.length ||
            (child.stops.length === best.stops.length &&
              (child.end < best.end ||
                (child.end === best.end && lex(child.stops, best.stops) < 0)))
          )
            best = child;
        }
        next.push(child);
      }
    // When two prefixes have the same visited set and final place, an earlier
    // departure can reproduce every future visit (waiting is allowed). A prefix
    // also needs an equal or better lexicographic order: a future opening can
    // erase the time advantage and make that order decisive.
    next.sort((a, b) => a.end - b.end || lex(a.stops, b.stops));
    const bestOrder = new Map<bigint, Prefix>();
    const candidates = next.filter((candidate) => {
      const key =
        candidate.taken * BigInt(slots.length) + BigInt(candidate.last);
      const previous = bestOrder.get(key);
      if (previous && lex(previous.stops, candidate.stops) <= 0) return false;
      bestOrder.set(key, candidate);
      return true;
    });
    if (slots.length > EXACT_CANDIDATES && candidates.length > BEAM_WIDTH) {
      limited = true;
      // Preserve coverage on both sides of a mandatory performance.
      const selected: Prefix[] = [];
      if (sessionId) {
        for (const fulfilled of [true, false])
          selected.push(
            ...candidates
              .filter((p) => p.hasSession === fulfilled)
              .slice(0, BEAM_WIDTH / 2),
          );
      }
      const seen = new Set(selected);
      for (const p of candidates) {
        if (selected.length >= BEAM_WIDTH) break;
        if (!seen.has(p)) selected.push(p);
      }
      frontier = selected;
    } else frontier = candidates;
  }
  const stops = best?.stops ?? [],
    included = new Set(stops.map((s) => s.id));
  for (const slot of slots) {
    const id = slot.venue.id;
    if (included.has(id)) continue;
    if (inclusions.has(id)) reasons[id] = { code: 'not-selected' };
    else if (limited) {
      // An instantaneous arrival at the original start is a lower bound for
      // every route. Only a physical/date limit even that optimistic test fails
      // is conclusive for an unexamined branch.
      const optimistic = attempt(
        slot,
        input.start,
        { method: 'same', minutes: 0, meters: 0 },
        input,
      );
      reasons[id] = 'id' in optimistic ? { code: 'search-limit' } : optimistic;
    } else if (possible.has(id) && sessionId)
      reasons[id] = { code: 'ticket-conflict' };
    else reasons[id] = earliest[id] ?? { code: 'not-selected' };
  }
  const end = best?.end ?? input.start;
  let ticketIssue: RealReason | undefined;
  if (sessionId && !best) {
    ticketIssue = reasons[sessionId] ??
      earliestTicket ?? { code: 'ticket-conflict' };
    if (limited && ticketIssue.code === 'ticket-late')
      ticketIssue = { code: 'search-limit' };
  }
  return {
    feasible: !!best,
    stops,
    end,
    spent: end - input.start,
    slack: input.start + input.budget - end,
    waiting: stops.reduce((sum, s) => sum + s.wait, 0),
    count: stops.filter((s) => !s.isTicket).length,
    reasons,
    strategy: limited ? 'bounded' : 'exact',
    ...(ticketIssue ? { ticketIssue } : {}),
  };
}
