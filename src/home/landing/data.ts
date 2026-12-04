// Read-only views over existing data for the homepage. Nothing here changes a
// planner, a dataset or stored state; every number is computed from them.
import { catalog, catalogById, tagCounts } from '../../city/catalog-model';
import { leg, project } from '../../city/model';
import { planReal, realWindows } from '../../city/real-planner';
import type { RealInput, RealPlan, RealVenue } from '../../city/real-types';
import { completeVisit, formatTime, solve } from '../../domain';
import { baseData } from '../../data';
import type { Language } from '../../i18n';
import summary from '../../../experiments/results/summary.json';

export { catalog, catalogById, formatTime };

// The city calendar covers 2026–2028. Use today in Astana, kept inside it.
export function astanaToday(): string {
  let today = '2026-12-05';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Almaty',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const v = (k: string) => parts.find((p) => p.type === k)?.value;
    const candidate = [v('year'), v('month'), v('day')].join('-');
    if (/^\d{4}-\d{2}-\d{2}$/.test(candidate)) today = candidate;
  } catch {}
  if (today < '2026-01-01') return '2026-01-01';
  if (today > '2028-12-31') return '2028-12-31';
  return today;
}

const locales: Record<Language, string> = { ru: 'ru-RU', kk: 'kk-KZ', en: 'en-GB' };
export function longDate(date: string, language: Language): string {
  try {
    return new Intl.DateTimeFormat(locales[language], {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(date + 'T12:00:00Z'));
  } catch {
    return date;
  }
}

export function shortDate(date: string, language: Language): string {
  try {
    return new Intl.DateTimeFormat(locales[language], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
  } catch {
    return date;
  }
}

export const facts = {
  places: catalog.length,
  verified: catalog.filter((v) => v.hours !== null).length,
  interests: Object.keys(tagCounts).length,
};

// ---- Learning district: the official example, exactly as the planner solves it.
const caseParams = { start: 600, budget: 60, interest: 'музыка', ticket: false };
export const caseExample = (() => {
  const plan = solve(baseData, caseParams);
  const late = (exit: number) => {
    const history = completeVisit(baseData, caseParams, [], exit);
    return solve(baseData, caseParams, history);
  };
  return {
    plan,
    venues: baseData.venues,
    on1029: late(629),
    on1031: late(631),
    deadline: caseParams.start + caseParams.budget,
  };
})();

// ---- Real Astana venue status on a date.
export type Status =
  | { kind: 'open' | 'outdoors'; text: string }
  | { kind: 'closed' | 'session' | 'unknown' };
export function statusOf(v: RealVenue, date: string): Status {
  if (v.access_type === 'ticketed_session') return { kind: 'session' };
  const day = realWindows(v, date);
  if (day === null) return { kind: 'unknown' };
  if (!day.length) return { kind: 'closed' };
  const text = day.map(([a, b]) => formatTime(a) + '–' + formatTime(b)).join(', ');
  return { kind: v.access_type === 'exterior_only' ? 'outdoors' : 'open', text };
}
const rank = { open: 0, outdoors: 1, session: 2, closed: 3, unknown: 4 } as const;
// Well-known places lead the list; the rest keep catalogue order.
const featured = ['peace', 'national', 'bayterek', 'opera', 'hazret-sultan', 'arts-museum'];
export function venuesFor(tag: string | null, date: string) {
  return catalog
    .filter((v) => !tag || v.tags.includes(tag))
    .map((v, i) => ({ v, status: statusOf(v, date), i }))
    .sort((a, b) => {
      const fa = featured.indexOf(a.v.id), fb = featured.indexOf(b.v.id);
      return (
        rank[a.status.kind] - rank[b.status.kind] ||
        (fa < 0 ? 99 : fa) - (fb < 0 ? 99 : fb) ||
        a.i - b.i
      );
    });
}
export const filterTags = ['museums', 'architecture', 'theatre', 'parks', 'art'].filter(
  (t) => t in tagCounts,
);

// ---- Ready-made walks: fixed inputs, recalculated by the real planner.
const presets: { origin: string; start: number; budget: number; tags: string[] }[] = [
  { origin: 'peace', start: 660, budget: 150, tags: ['architecture', 'heritage'] },
  { origin: 'bayterek', start: 600, budget: 180, tags: ['museums'] },
  { origin: 'presidential-park', start: 900, budget: 150, tags: ['parks', 'art'] },
];
export type ExampleWalk = {
  index: number;
  input: RealInput;
  plan: RealPlan;
  meters: number;
};
export function exampleWalks(date: string): ExampleWalk[] {
  return presets.map((p, index) => {
    const o = catalogById.get(p.origin)!;
    const input: RealInput = {
      date,
      origin: { id: o.id, lat: o.lat, lng: o.lng },
      start: p.start,
      budget: p.budget,
      tags: p.tags,
    };
    let plan: RealPlan;
    try {
      plan = planReal(catalog, input);
    } catch {
      plan = {
        feasible: false,
        stops: [],
        end: p.start,
        spent: 0,
        slack: p.budget,
        waiting: 0,
        count: 0,
        reasons: {},
        strategy: 'exact',
      };
    }
    const meters = plan.stops.reduce((n, s) => n + s.travel.meters, 0);
    return { index, input, plan, meters };
  });
}

// ---- Cartography in the same projected units as the city map (≈6 m each).
export const point = (v: { lat: number; lng: number }) => project(v.lat, v.lng);
export const allPoints = catalog.map((v) => ({ id: v.id, p: point(v) }));
export function routeLine(ids: string[]): number[][] {
  const line: number[][] = [];
  for (let i = 1; i < ids.length; i++) {
    const a = catalogById.get(ids[i - 1])!, b = catalogById.get(ids[i])!;
    const geometry = ids[i - 1] !== ids[i] ? leg(ids[i - 1], ids[i])?.geometry : undefined;
    line.push(...(geometry ?? [point(a), point(b)]));
  }
  return line;
}

// ---- Experiment summary recorded by `npm run experiment`.
export const lab = {
  scenarios: summary.scenarioCount,
  feasible: summary.feasibleCount,
  modes: summary.modes,
};
