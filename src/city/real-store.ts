import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { catalog, catalogById, tagCounts } from './catalog-model';
import {
  planReal,
  validateRealInput,
  type RealInput,
  type RealPlan,
} from './real-planner';
import { formatTime } from '../domain';
import type { Language } from './model';
import { realWindows } from './real-planner';
export const formatWindows = (
  intervals: [number, number][] | null,
  closed: string,
  unknown: string,
) =>
  intervals === null
    ? unknown
    : intervals
        .map(([a, b]) => formatTime(a) + '–' + formatTime(b))
        .join(' / ') || closed;
const first = catalogById.get('bayterek') ?? catalog[0];
function initial(date: string): RealInput {
  return {
    origin: { id: first.id, lat: first.lat, lng: first.lng },
    start: 600,
    budget: 180,
    date: date < '2026-01-01' || date > '2028-12-31' ? '2026-12-05' : date,
    tags: ['museums', 'architecture'].filter((k) => k in tagCounts),
  };
}
function astanaDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Almaty',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const v = (k: string) => parts.find((p) => p.type === k)?.value;
  return [v('year'), v('month'), v('day')].join('-');
}
interface State {
  input: RealInput;
  result: RealPlan;
  selectedId: string;
  progress: number | null;
  ready: boolean;
  issue: boolean;
}
const seed = initial('2026-12-05');
const baseline: State = {
  input: seed,
  result: planReal(catalog, seed),
  selectedId: first.id,
  progress: null,
  ready: false,
  issue: false,
};
let snapshot = baseline,
  hydration: Promise<void> | undefined,
  queue = Promise.resolve();
const key = 'sapar.real-itinerary.v2',
  listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
function set(value: State) {
  snapshot = value;
  emit();
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function store(next: State) {
  if (!snapshot.ready) return;
  set(next);
  const content = JSON.stringify({
    input: next.input,
    selectedId: next.selectedId,
    progress: next.progress,
  });
  queue = queue.then(async () => {
    try {
      await AsyncStorage.setItem(key, content);
      if (snapshot.issue) set({ ...snapshot, issue: false });
    } catch {
      if (!snapshot.issue) set({ ...snapshot, issue: true });
    }
  });
}
async function hydrate() {
  let input = initial(astanaDate()),
    selectedId = first.id,
    progress: number | null = null,
    issue = false;
  try {
    const s = await AsyncStorage.getItem(key);
    if (s) {
      if (s.length > 16000) throw Error('Invalid city state');
      const o = JSON.parse(s);
      validateRealInput(o.input, catalog);
      if (
        o.input.origin.lat < 50.95 ||
        o.input.origin.lat > 51.3 ||
        o.input.origin.lng < 71.15 ||
        o.input.origin.lng > 71.8
      )
        throw Error('Invalid city origin');
      const { date, start, budget, tags, origin, session } =
        o.input as RealInput;
      const known = origin.id ? catalogById.get(origin.id) : undefined;
      const normalizedOrigin =
        known && known.lat === origin.lat && known.lng === origin.lng
          ? { id: known.id, lat: known.lat, lng: known.lng }
          : { lat: origin.lat, lng: origin.lng };
      input = { date, start, budget, tags, origin: normalizedOrigin, session };
      selectedId = catalogById.has(o.selectedId) ? o.selectedId : first.id;
      progress =
        Number.isInteger(o.progress) && o.progress >= 0 ? o.progress : null;
    }
  } catch {
    issue = true;
  }
  const result = planReal(catalog, input);
  set({
    input,
    selectedId,
    result,
    progress:
      progress !== null && progress <= result.stops.length ? progress : null,
    issue,
    ready: true,
  });
}
export function useRealWalk() {
  const state = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => baseline,
  );
  useEffect(() => {
    hydration ??= hydrate();
  }, []);
  return state;
}
export function applyReal(input: RealInput) {
  if (snapshot.progress !== null) return;
  validateRealInput(input, catalog);
  store({
    ...snapshot,
    input,
    result: planReal(catalog, input),
    progress: null,
  });
}
export function selectReal(id: string) {
  if (catalogById.has(id)) store({ ...snapshot, selectedId: id });
}
export function followReal(progress: number | null) {
  if (
    progress !== null &&
    (!Number.isInteger(progress) ||
      progress < 0 ||
      progress > snapshot.result.stops.length)
  )
    return;
  store({
    ...snapshot,
    progress,
    selectedId:
      progress !== null
        ? (snapshot.result.stops[progress]?.id ?? snapshot.selectedId)
        : snapshot.selectedId,
  });
}
export function realGuide(state: State, language: Language) {
  const v = catalogById.get(state.selectedId)!;
  const win = realWindows(v, state.input.date),
    hours = formatWindows(win, 'closed', 'unverified');
  const itinerary = state.result.stops.map(
    (s) => catalogById.get(s.id)!.name[language],
  );
  const facts = JSON.stringify({
    scope: 'Real Astana. Use only these facts; unknown stays unknown.',
    date: state.input.date,
    selected: v.name[language],
    address: v.address,
    hours,
    access: v.access_type,
    visitEstimateMinutes: v.typical_visit_minutes,
    ticket: v.ticket,
    verified: v.verified_on,
    officialSources: v.sources.map((x) => x.url),
    interests: state.input.tags,
    departure: formatTime(state.input.start),
    budget: state.input.budget,
    route: state.result.stops.map((s, i) => ({
      place: itinerary[i],
      from: formatTime(s.start),
      to: formatTime(s.end),
      distanceMetres: s.travel.meters,
      estimate: s.travel.method,
      completed: i < (state.progress ?? 0),
    })),
    travelAssumption:
      '4.5 km/h; straight line is a lower bound, not street directions.',
  });
  return {
    name: v.name[language],
    detail: v.address,
    route: itinerary.join(' → '),
    facts: facts.slice(0, 6400),
  };
}
