import {
  completeVisit,
  formatTime,
  solve,
  validateDataset,
  validateHistory,
  validateParams,
} from '../domain';
import type { Dataset, HistoryEntry, Params, Result } from '../domain/types';
import { baseData, ticketData, loadPreset } from '../data';

export interface Walk {
  data: Dataset;
  params: Params;
  history: HistoryEntry[];
  active: boolean;
  waived: boolean;
}
export const fresh = (): Walk => ({
  data: validateDataset(baseData),
  params: { start: 600, budget: 60, interest: 'музыка', ticket: false },
  history: [],
  active: false,
  waived: false,
});
export function fromPreset(id: string): Walk {
  const v = loadPreset(id);
  return { ...v, active: v.history.length > 0, waived: false };
}
export function applyParams(w: Walk, p: Params): Walk {
  validateParams(p);
  if (w.active && (p.start !== w.params.start || p.budget !== w.params.budget))
    throw Error(
      'Во время прогулки время старта и исходный лимит зафиксированы.',
    );
  const missedTicket =
    w.params.ticket &&
    !p.ticket &&
    !!solve(w.data, w.params, w.history).ticketIssue;
  if ((w.active || missedTicket) && p.ticket !== w.params.ticket)
    throw Error(
      'Во время прогулки управление обязательным сеансом доступно в билете.',
    );
  let data = w.data;
  const officialQuarter =
    data.venues.length === baseData.venues.length &&
    baseData.venues.every((v) =>
      data.venues.some((other) => other.id === v.id),
    );
  if (officialQuarter && p.ticket !== w.params.ticket && !w.waived) {
    const prev = w.params.ticket ? ticketData.travel : baseData.travel,
      target = p.ticket ? ticketData.travel : baseData.travel;
    const travel = Object.fromEntries(
      Object.entries(data.travel).map(([from, row]) => [
        from,
        Object.fromEntries(
          Object.entries(row).map(([to, minutes]) => [
            to,
            prev[from]?.[to] === minutes
              ? (target[from]?.[to] ?? minutes)
              : minutes,
          ]),
        ),
      ]),
    );
    data = { ...data, travel };
  }
  return { ...w, data, params: p, waived: p.ticket ? false : w.waived };
}
// "New walk": leave an active or finished walk and return to the official
// preset (10:00, music, 60 min, no ticket). The visitor's dataset edits stay;
// travel times the ticket switch had changed go back through applyParams.
export function newWalk(w: Walk): Walk {
  const idle = { ...w, history: [], active: false };
  return { ...applyParams(idle, fresh().params), waived: false };
}
export function finishVisit(w: Walk, exit: number): Walk {
  return {
    ...w,
    active: true,
    history: completeVisit(w.data, w.params, w.history, exit),
  };
}
export function withoutTicket(w: Walk): Walk {
  const result = solve(w.data, w.params, w.history);
  if (!w.params.ticket || !result.ticketIssue)
    throw Error('Пропущенного обязательного сеанса нет.');
  return {
    ...w,
    active: true,
    waived: true,
    params: { ...w.params, ticket: false },
  };
}
export function decodeWalk(value: string): Walk {
  const s = JSON.parse(value);
  if (s?.version !== 1 || !s.walk)
    throw Error('Версия сохранения не поддерживается.');
  const w = s.walk;
  const data = validateDataset(w.data),
    params = validateParams(w.params);
  if (
    typeof w.active !== 'boolean' ||
    typeof w.waived !== 'boolean' ||
    !Array.isArray(w.history) ||
    (!w.active && w.history.length) ||
    (w.waived && (w.params.ticket || !w.active))
  )
    throw Error('Нарушена структура сохранённой прогулки.');
  const history = validateHistory(w.history, data, params);
  return { data, params, history, active: w.active, waived: w.waived };
}
export function changes(before: Result, after: Result): string {
  const messages: string[] = [];
  for (const s of before.stops) {
    const n = after.stops.find((t) => t.id === s.id);
    if (!n)
      messages.push(
        after.reasons[s.id] ??
          after.ticketIssue?.reason ??
          `${s.id} исключена из оставшегося маршрута.`,
      );
    else if (n.start !== s.start || n.end !== s.end)
      messages.push(
        `${s.id} — новое время визита ${formatTime(n.start)}–${formatTime(n.end)}.`,
      );
  }
  for (const s of after.stops)
    if (!before.stops.some((t) => t.id === s.id))
      messages.push(
        `Добавлена ${s.id}, ${formatTime(s.start)}–${formatTime(s.end)}.`,
      );
  return messages.join(' ') || 'Расписание посещений сохранилось.';
}
