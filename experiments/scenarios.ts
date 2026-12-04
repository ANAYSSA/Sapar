import kui from './inputs/01-kui.json';
import archive from './inputs/02-archive.json';
import crossing from './inputs/03-crossing.json';
import station from './inputs/04-station.json';
import { validateDataset, validateParams } from '../src/domain';

export const maps = [kui, archive, crossing, station];

export function makeScenarios() {
  const variants = ['исходный', 'переход +5 мин', 'сеанс −5 мин'] as const;
  return maps.flatMap((map) =>
    variants.map((variant, i) => {
      // Each call returns a fresh set of venues, ticket and matrix rows.
      const data = validateDataset(map.data);
      if (i === 1) data.travel[map.change.from][map.change.to] += 5;
      if (i === 2) {
        data.ticket.start -= 5;
        data.ticket.end -= 5;
      }
      return {
        id: map.id + '-' + ['base', 'edge', 'early'][i],
        mapId: map.id,
        title: map.title,
        note: map.note,
        variant,
        label: map.title + ' · ' + variant,
        changed:
          i === 1 ? map.change.from + ' → ' + map.change.to : i === 2 ? 'Сеанс ' + data.ticket.venueId : null,
        data: validateDataset(data),
        params: validateParams(map.params),
      };
    }),
  );
}
