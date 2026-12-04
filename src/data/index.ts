import venues from './venues.json';
import baseTravel from './travel-base.json';
import ticketTravel from './travel-ticket.json';
import ticket from './ticket.json';
import boundary from './boundary.json';
import rawPresets from './presets.json';
import { completeVisit, validateDataset, validateParams } from '../domain';
import type { Dataset, HistoryEntry, Params, Preset } from '../domain';

export const baseData = validateDataset({ venues, travel: baseTravel, ticket });
export const ticketData = validateDataset({ venues, travel: ticketTravel, ticket });
const datasets = { base: baseData, ticket: ticketData, boundary: validateDataset(boundary) };

const presetIds = new Set<string>();
export const presets: Preset[] = rawPresets.map(p => {
  if (!p.id || presetIds.has(p.id) || !p.name || !p.description) throw new Error('Демо: проверьте ID, название и описание сценария.');
  presetIds.add(p.id);
  if (p.dataset !== 'base' && p.dataset !== 'ticket' && p.dataset !== 'boundary') throw new Error(`Демо ${p.id}: неизвестный набор данных.`);
  if (!Array.isArray(p.exits) || !p.exits.every(n => Number.isInteger(n) && n >= 0 && n <= 1440)) {
    throw new Error(`Демо ${p.id}: проверьте время выхода из площадок.`);
  }
  return { ...p, dataset: p.dataset, params: validateParams(p.params) };
});

export function loadPreset(id: string): { data: Dataset; params: Params; history: HistoryEntry[] } {
  const preset = presets.find(item => item.id === id);
  if (!preset) throw new Error('Демо: такого сценария нет.');
  const data = validateDataset(datasets[preset.dataset]);
  const params = validateParams(preset.params);
  const history = preset.exits.reduce<HistoryEntry[]>((past, exit) => completeVisit(data, params, past, exit), []);
  return { data, params, history };
}
