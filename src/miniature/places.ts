// What the miniature says about a place. Everything comes from the verified city
// catalogue (names, hours, visit length, tickets, sources) and from the SAPAR notes
// in stories.ts; walking times come from the real planner's own estimate.
import { catalog, catalogById } from '../city/catalog-model';
import { estimateTravel, realWindows } from '../city/real-planner';
import type { RealVenue } from '../city/real-types';
import { leg } from '../city/model';
import { storyOf } from '../city/stories';
import type { Language } from '../city/model';

export type Kind = 'stage' | 'museum' | 'art' | 'faith' | 'park' | 'landmark' | 'science';
// The first matching tag decides how a place looks on the model.
const order: [string, Kind][] = [
  ['theatre', 'stage'],
  ['concerts', 'stage'],
  ['museums', 'museum'],
  ['art', 'art'],
  ['architecture', 'landmark'],
  ['parks', 'park'],
  ['heritage', 'faith'],
  ['science', 'science'],
  ['family', 'science'],
];
export const kinds: Record<Kind, { color: string; glyph: string; name: Record<Language, string> }> = {
  stage: { color: '#8E3B46', glyph: '♪', name: { ru: 'Сцена', kk: 'Сахна', en: 'Stage' } },
  museum: { color: '#835625', glyph: 'M', name: { ru: 'Музей', kk: 'Мұражай', en: 'Museum' } },
  art: { color: '#6B4C8A', glyph: '◆', name: { ru: 'Искусство', kk: 'Өнер', en: 'Art' } },
  faith: { color: '#2A8079', glyph: '☾', name: { ru: 'Наследие', kk: 'Мұра', en: 'Heritage' } },
  park: { color: '#4F7B3F', glyph: '❦', name: { ru: 'Парк', kk: 'Саябақ', en: 'Park' } },
  landmark: { color: '#086357', glyph: '▲', name: { ru: 'Памятник', kk: 'Ескерткіш', en: 'Landmark' } },
  science: { color: '#2F5E8A', glyph: '✦', name: { ru: 'Наука и семья', kk: 'Ғылым мен отбасы', en: 'Science & family' } },
};
export function kindOf(v: RealVenue): Kind {
  for (const [tag, kind] of order) if (v.tags.includes(tag)) return kind;
  return 'landmark';
}
// Mosques carry the heritage tag after architecture; show them as places of faith.
// The Wall of Peace is a monument in a park, not a park itself.
const special: Record<string, Kind> = { 'hazret-sultan': 'faith', 'nur-astana': 'faith', 'wall-of-peace': 'landmark' };
export const placeKind = (id: string): Kind => special[id] ?? kindOf(catalogById.get(id)!);
export const venueOf = (id: string) => catalogById.get(id)!;
export const allPlaces = catalog;

export function shortName(name: string, max = 24) {
  return name.length > max ? name.slice(0, max - 1).trimEnd() + '…' : name;
}
export const summary = (id: string, language: Language) => storyOf(id)?.short[language];
export const story = (id: string, language: Language) => storyOf(id)?.story[language];
export const hoursOn = (id: string, date: string) => realWindows(venueOf(id), date);

export type WalkLeg = { from: string; to: string; meters: number; minutes: number; method: string; geometry?: number[][] };
export type Walk = { legs: WalkLeg[]; walking: number; visiting: number; meters: number };
// Legs between stops in the order the visitor added them, using the same estimate
// as the real planner (the walking network where both ends are on it, else a straight line).
export function walkOf(ids: string[]): Walk {
  const legs: WalkLeg[] = [];
  for (let i = 1; i < ids.length; i++) {
    const a = venueOf(ids[i - 1]),
      b = venueOf(ids[i]);
    const t = estimateTravel({ id: a.id, lat: a.lat, lng: a.lng }, { id: b.id, lat: b.lat, lng: b.lng });
    legs.push({ from: a.id, to: b.id, meters: t.meters, minutes: t.minutes, method: t.method, geometry: t.method === 'osm' ? leg(a.id, b.id)?.geometry : undefined });
  }
  return {
    legs,
    walking: legs.reduce((s, l) => s + l.minutes, 0),
    meters: legs.reduce((s, l) => s + l.meters, 0),
    visiting: ids.reduce((s, id) => s + venueOf(id).typical_visit_minutes, 0),
  };
}
