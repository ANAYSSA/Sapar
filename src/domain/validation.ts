import type { Dataset, HistoryEntry, Params } from './types';

type ObjectValue = Record<string, unknown>;

function isRecord(value: unknown): value is ObjectValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function object(value: unknown, field: string): ObjectValue {
  if (!isRecord(value)) throw new Error(`${field}: нужен объект с полями.`);
  return value;
}

function nonempty(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field}: укажите текст.`);
  return value;
}

function integer(value: unknown, field: string, min = 0, max = 1440): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${field}: введите целое число от ${min} до ${max}.`);
  }
  return value;
}

function flag(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`${field}: выберите «да» или «нет».`);
  return value;
}

export function parseTime(value: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if ((hour < 24 && minute < 60) || (hour === 24 && minute === 0)) return hour * 60 + minute;
  }
  throw new Error('Время: укажите ЧЧ:ММ, например 10:29.');
}

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function validateParams(raw: unknown): Params {
  const p = object(raw, 'Параметры прогулки');
  const start = integer(p.start, 'Старт', 0, 1439);
  const budget = integer(p.budget, 'Бюджет', 1);
  if (start + budget > 1440) throw new Error('Бюджет: прогулка должна закончиться до конца выбранного дня.');
  const interest = nonempty(p.interest, 'Интерес');
  const more = p.additionalInterests;
  if (more !== undefined && (!Array.isArray(more) || !more.every(v => typeof v === 'string' && v.trim()))) {
    throw new Error('Интерес: укажите текст.');
  }
  const additional = [...new Set((more ?? []) as string[])].filter(v => v !== interest);
  return { start, budget, interest, ...(additional.length ? {additionalInterests:additional} : {}), ticket: flag(p.ticket, 'Билет') };
}

export function validateDataset(raw: unknown): Dataset {
  const d = object(raw, 'Данные квартала');
  if (!Array.isArray(d.venues)) throw new Error('Площадки: нужен список.');
  const ids = new Set(['S']);
  const venues = d.venues.map((rawVenue, i) => {
    const v = object(rawVenue, `Площадка №${i + 1}`);
    const id = nonempty(v.id, 'ID площадки');
    if (ids.has(id)) throw new Error(`ID ${id}: идентификаторы должны быть уникальны, S обозначает старт.`);
    ids.add(id);
    const opensAt = integer(v.opensAt, `${id} · открытие`, 0, 1439);
    const closesAt = integer(v.closesAt, `${id} · закрытие`, 1);
    if (closesAt <= opensAt) throw new Error(`${id} · закрытие должно быть позже открытия.`);
    return {
      id, name: nonempty(v.name, `${id} · название`), theme: nonempty(v.theme, `${id} · тема`),
      description: nonempty(v.description, `${id} · описание`), opensAt, closesAt,
      duration: integer(v.duration, `${id} · длительность`, 1),
      available: flag(v.available, `${id} · доступность`),
    };
  });
  const ticketRaw = object(d.ticket, 'Билет');
  const venueId = nonempty(ticketRaw.venueId, 'Билет · площадка');
  if (!venues.some(v => v.id === venueId)) throw new Error('Билет · площадка: такого ID нет в списке.');
  const start = integer(ticketRaw.start, 'Билет · начало', 0, 1439);
  const end = integer(ticketRaw.end, 'Билет · конец', 1);
  if (end <= start) throw new Error('Билет · конец сеанса должен быть позже начала.');
  const rawMatrix = object(d.travel, 'Переходы');
  const travel: Dataset['travel'] = Object.create(null);
  for (const from of ids) {
    const row = object(rawMatrix[from], `Переходы из ${from}`);
    travel[from] = Object.create(null);
    for (const { id } of venues) {
      if (id !== from) travel[from][id] = integer(row[id], `Переход ${from} → ${id}`);
    }
  }
  return { venues, travel, ticket: { venueId, start, end } };
}

// Validate archived events against their recorded timings. A later edit of a venue
// or a walk to it cannot retroactively invalidate an event already observed.
export function validateHistory(raw: unknown, data: Dataset, params: Params): HistoryEntry[] {
  if (!Array.isArray(raw)) throw new Error('История: нужен список посещений.');
  let previousExit = params.start;
  const visited = new Set<string>();
  return raw.map((entry, index) => {
    const label = `Визит №${index + 1}`;
    const e = object(entry, label);
    const id = nonempty(e.id, `${label} · ID`);
    if (!data.venues.some(v => v.id === id) || visited.has(id)) throw new Error(`${label}: отсутствующая или повторная площадка ${id}.`);
    const arrival = integer(e.arrival, `${label} · прибытие`);
    const travel = integer(e.travel, `${label} · переход`);
    const wait = integer(e.wait, `${label} · ожидание`);
    const start = integer(e.start, `${label} · начало`);
    const end = integer(e.end, `${label} · окончание`);
    const actualExit = integer(e.actualExit, `${label} · фактический выход`);
    const isTicket = flag(e.isTicket, `${label} · билет`);
    if (arrival !== previousExit + travel || start !== arrival + wait || end <= start || actualExit < end) {
      throw new Error(`${label}: проверьте хронологию прибытия, полного визита и фактического выхода.`);
    }
    previousExit = actualExit;
    visited.add(id);
    return { id, travel, arrival, wait, start, end, actualExit, isTicket };
  });
}
