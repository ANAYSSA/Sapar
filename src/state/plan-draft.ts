import {
  formatTime,
  parseTime,
  selectedThemes,
  validateDataset,
} from '../domain';
import type { Walk } from './model';
import { applyParams } from './model';
import { workspaceCopy } from '../home/workspace-copy';

export interface WalkDraft {
  start: string;
  budget: string;
  interests: string[];
  ticket: boolean;
  venue: string;
  sessionStart: string;
  sessionEnd: string;
}
export function draftOf(walk: Walk): WalkDraft {
  return {
    start: formatTime(walk.params.start),
    budget: String(walk.params.budget),
    interests: selectedThemes(walk.params),
    ticket: walk.params.ticket,
    venue: walk.data.ticket.venueId,
    sessionStart: formatTime(walk.data.ticket.start),
    sessionEnd: formatTime(walk.data.ticket.end),
  };
}
function clock(raw: string, label: string): number {
  try {
    return parseTime(raw.trim());
  } catch {
    throw Error(label + ' — введите время в формате ЧЧ:ММ.');
  }
}
export function applyWalkDraft(w: Walk, draft: WalkDraft): Walk {
  const start = clock(draft.start, 'Время старта');
  const budget = Number(draft.budget);
  if (!/^\d+$/.test(draft.budget.trim()) || budget < 15 || budget > 480)
    throw Error(workspaceCopy.ru.budgetError);
  if (!draft.interests.length) throw Error(workspaceCopy.ru.emptyTheme);
  const next = applyParams(w, {
    start,
    budget,
    interest: draft.interests[0],
    ...(draft.interests.length > 1
      ? { additionalInterests: draft.interests.slice(1) }
      : {}),
    ticket: draft.ticket,
  });
  if (!draft.ticket) return next;
  const session = {
    venueId: draft.venue,
    start: clock(draft.sessionStart, 'Начало сеанса'),
    end: clock(draft.sessionEnd, 'Конец сеанса'),
  };
  if (session.end <= session.start) throw Error(workspaceCopy.ru.hours);
  return { ...next, data: validateDataset({ ...next.data, ticket: session }) };
}
