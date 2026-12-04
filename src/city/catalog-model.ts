import raw from './catalog.json';
import type { RealVenue, RealDay } from './real-types';
const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const url = (v: unknown) => {
  try {
    return typeof v === 'string' && new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};
const minute = (n: unknown) =>
  Number.isInteger(n) && Number(n) >= 0 && Number(n) <= 1440;
function day(v: unknown): v is RealDay {
  return (
    v === null ||
    (Array.isArray(v) &&
      v.every(
        (slot, i) =>
          Array.isArray(slot) &&
          slot.length === 2 &&
          minute(slot[0]) &&
          minute(slot[1]) &&
          slot[0] < slot[1] &&
          (!i || v[i - 1][1] <= slot[0]),
      ))
  );
}
export function readCatalog(value: unknown): RealVenue[] {
  if (!Array.isArray(value) || !value.length)
    throw Error('Empty city catalogue');
  const ids = new Set<string>();
  return value.map((v, index) => {
    if (
      !isObj(v) ||
      typeof v.id !== 'string' ||
      !v.id ||
      ids.has(v.id) ||
      !isObj(v.name) ||
      !['ru', 'kk', 'en'].every(
        (k) =>
          typeof (v.name as Record<string, unknown>)[k] === 'string' &&
          String((v.name as Record<string, unknown>)[k]).trim(),
      ) ||
      !Array.isArray(v.tags) ||
      !v.tags.length ||
      !v.tags.every((t) => typeof t === 'string') ||
      typeof v.lat !== 'number' ||
      v.lat < 50.95 ||
      v.lat > 51.3 ||
      typeof v.lng !== 'number' ||
      v.lng < 71.15 ||
      v.lng > 71.8 ||
      typeof v.address !== 'string' ||
      !['walk_in', 'ticketed_session', 'exterior_only'].includes(
        String(v.access_type),
      ) ||
      !Number.isInteger(v.typical_visit_minutes) ||
      Number(v.typical_visit_minutes) <= 0 ||
      !isObj(v.ticket) ||
      !['paid', 'free', 'unknown'].includes(String(v.ticket.kind)) ||
      !(v.ticket.url === null || url(v.ticket.url)) ||
      !Array.isArray(v.sources) ||
      !v.sources.length ||
      !v.sources.every(
        (s) => isObj(s) && url(s.url) && typeof s.confirms === 'string',
      ) ||
      typeof v.verified_on !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(v.verified_on)
    )
      throw Error('Invalid city venue ' + index);
    if (
      v.hours !== null &&
      (!isObj(v.hours) ||
        !Array.isArray(v.hours.week) ||
        v.hours.week.length !== 7 ||
        !v.hours.week.every(day) ||
        (v.hours.lastAdmission != null && !minute(v.hours.lastAdmission)) ||
        (v.hours.special != null &&
          (!isObj(v.hours.special) ||
            !Object.values(v.hours.special).every(day))))
    )
      throw Error('Invalid hours: ' + v.id);
    ids.add(v.id);
    return v as unknown as RealVenue;
  });
}
export const catalog = readCatalog(raw);
export const catalogById = new Map(catalog.map((v) => [v.id, v]));
export const tagCounts = Object.fromEntries(
  [...new Set(catalog.flatMap((v) => v.tags))].map((tag) => [
    tag,
    catalog.filter((v) => v.tags.includes(tag)).length,
  ]),
);
