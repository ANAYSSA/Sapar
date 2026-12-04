import catalog from './venues.json';
import network from './walks.json';
import extended from './network-extra.json';

export type Language = 'ru' | 'kk' | 'en';
export type Category = 'architecture' | 'music' | 'museum';
export type Theme = Category | 'all';
export type Names = Record<Language, string>;
export type CityVenue = {
  id: string;
  category: Category;
  lat: number;
  lon: number;
  name: Names;
  description: Names;
  sourceUrl: string;
};
export type CityState = {
  selectedId: string;
  stopIds: string[];
  theme: Theme;
  visitedIds: string[];
};
export type CityLeg = { meters: number; geometry: number[][] };
export const places: readonly CityVenue[] = catalog.map((p) => ({
  ...p,
  category: p.category as Category,
}));
const byId = new Map(places.map((v) => [v.id, v]));
const paths: Record<string, CityLeg> = { ...extended.paths, ...network.paths };
const locations: Record<string, { lat: number; lon: number }> =
  extended.locations;
export const networkLocation = (id: string) => locations[id] ?? byId.get(id);
export const venue = (id: string) => byId.get(id);
export const leg = (from: string, to: string): CityLeg =>
  paths[from + '>' + to];
export function distance(ids: readonly string[]) {
  return ids.slice(1).reduce((sum, id, i) => sum + leg(ids[i], id).meters, 0);
}
export function recommended(
  start: string,
  theme: Theme,
  visited: readonly string[] = [],
): string[] {
  if (!byId.has(start)) throw Error('Unknown city start');
  const choices = places.filter(
    (v) =>
      v.id !== start &&
      !visited.includes(v.id) &&
      (theme === 'all' || v.category === theme),
  );
  const target = 1 + Math.min(2, choices.length);
  let best: string[] = [start],
    bestMeters = Infinity;
  function visit(ids: string[], meters: number) {
    if (ids.length === target) {
      if (
        meters < bestMeters ||
        (meters === bestMeters && ids.join('/') < best.join('/'))
      ) {
        best = ids;
        bestMeters = meters;
      }
      return;
    }
    for (const next of choices) {
      if (!ids.includes(next.id))
        visit(
          [...ids, next.id],
          meters + leg(ids[ids.length - 1], next.id).meters,
        );
    }
  }
  visit([start], 0);
  return best;
}
export const initialCity: CityState = {
  selectedId: 'bayterek',
  theme: 'all',
  visitedIds: [],
  stopIds: recommended('bayterek', 'all'),
};
export function restoreCity(raw: unknown): CityState {
  if (
    !raw ||
    typeof raw !== 'object' ||
    !('selectedId' in raw) ||
    typeof raw.selectedId !== 'string' ||
    !byId.has(raw.selectedId) ||
    !('stopIds' in raw) ||
    !Array.isArray(raw.stopIds) ||
    !raw.stopIds.length ||
    raw.stopIds.length > places.length ||
    raw.stopIds.some((id) => typeof id !== 'string' || !byId.has(id)) ||
    new Set(raw.stopIds).size !== raw.stopIds.length
  )
    return initialCity;
  const theme =
    'theme' in raw &&
    (raw.theme === 'architecture' ||
      raw.theme === 'music' ||
      raw.theme === 'museum')
      ? raw.theme
      : 'all';
  const ids = raw.stopIds as string[];
  const visitedIds =
    'visitedIds' in raw &&
    Array.isArray(raw.visitedIds) &&
    raw.visitedIds.every((id, i) => ids[i] === id)
      ? ([...raw.visitedIds] as string[])
      : [];
  return { selectedId: raw.selectedId, stopIds: [...ids], theme, visitedIds };
}
export const walkingMinutes = (meters: number) => Math.ceil(meters / 75);
export function recommendRemaining(state: CityState): CityState {
  const prefix = state.visitedIds;
  const current = prefix.at(-1) ?? state.stopIds[0];
  const next = recommended(current, state.theme, prefix);
  return {
    ...state,
    stopIds: prefix.length ? [...prefix, ...next.slice(1)] : next,
  };
}
export function arrive(state: CityState): CityState {
  if (!state.visitedIds.length && state.stopIds.length < 2) return state;
  const next = state.stopIds[state.visitedIds.length];
  return next
    ? { ...state, visitedIds: [...state.visitedIds, next], selectedId: next }
    : state;
}
export function project(lat: number, lon: number): [number, number] {
  return [
    (((lon + 180) / 360) * 16384 - 11441) * 256,
    (((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 16384 -
      5474) *
      256,
  ];
}
export function kilometer(meters: number, language: Language) {
  return (
    (meters / 1000).toFixed(2).replace('.', language === 'en' ? '.' : ',') +
    (language === 'en' ? ' km' : ' км')
  );
}
export function directions(ids: readonly string[]): string {
  const coords = (id: string) => {
    const point = venue(id)!;
    return point.lat + ',' + point.lon;
  };
  if (ids.length < 2)
    return (
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(coords(ids[0]))
    );
  const waypoints = ids.slice(1, -1).map(coords).join('|');
  return (
    'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=' +
    encodeURIComponent(coords(ids[0])) +
    '&destination=' +
    encodeURIComponent(coords(ids[ids.length - 1])) +
    (waypoints ? '&waypoints=' + encodeURIComponent(waypoints) : '')
  );
}
export function cityGuideFacts(language: Language, state: CityState): string {
  const selected = venue(state.selectedId)!;
  return [
    'Astana, Kazakhstan. Real city places and walking paths from local OpenStreetMap data. Hours, live access and tickets are unverified.',
    'Selected place: ' +
      selected.name[language] +
      '. ' +
      selected.description[language] +
      ' ' +
      selected.lat +
      ', ' +
      selected.lon +
      '. Source: ' +
      selected.sourceUrl,
    'Itinerary in order from its start: ' +
      state.stopIds.map((id) => venue(id)!.name[language]).join(' → ') +
      '.',
    'Selected category on the city map: ' + state.theme + '.',
    'Actual confirmed city stops: ' +
      state.visitedIds.map((id) => venue(id)!.name[language]).join(' → ') +
      '. Estimated walking only, 4.5 km/h, ' +
      walkingMinutes(distance(state.stopIds)) +
      ' min, excluding visits and waiting.',
    'Total distance between pedestrian approaches: ' +
      distance(state.stopIds) +
      ' m.',
    ...state.stopIds
      .slice(1)
      .map(
        (id, i) =>
          venue(state.stopIds[i])!.name[language] +
          ' → ' +
          venue(id)!.name[language] +
          ': ' +
          leg(state.stopIds[i], id).meters +
          ' m.',
      ),
    'Catalogue: ' +
      places
        .map(
          (v) =>
            v.name[language] +
            ' (' +
            v.category +
            ', ' +
            v.lat +
            ', ' +
            v.lon +
            ')',
        )
        .join('; '),
  ].join('\n');
}
