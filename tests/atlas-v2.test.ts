import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, readCatalog } from '../src/city/catalog-model';
import { leg, networkLocation } from '../src/city/model';
import {
  estimateTravel,
  planReal,
  realWindows,
} from '../src/city/real-planner';
import { routeContext } from '../src/guide/chat';

test('the sourced city snapshot is complete and every listed pair has a walk on the offline street graph', () => {
  assert.ok(catalog.length >= 25);
  assert.ok(catalog.filter((v) => v.hours).length >= 25);
  for (const a of catalog) {
    assert.ok(a.sources.length && a.verified_on);
    assert.ok(networkLocation(a.id));
    for (const b of catalog) {
      if (a === b) continue;
      const path = leg(a.id, b.id);
      assert.ok(
        path && path.geometry.length >= 2 && path.meters >= 0,
        a.id + ' → ' + b.id,
      );
      assert.equal(estimateTravel(a, b).method, 'osm');
    }
  }
});
test('city data with an unsafe source or malformed hours never reaches a venue link or the calendar', () => {
  assert.throws(() =>
    readCatalog([
      {
        ...catalog[0],
        sources: [{ url: 'javascript:void(0)', confirms: 'fixture' }],
      },
    ]),
  );
  assert.throws(() =>
    readCatalog([{ ...catalog[0], hours: { week: [[[700, 600]]] } }]),
  );
});
test('museum visitor hours, lunch breaks and unverified venues drive scheduling without entering the case dataset', () => {
  const museum = catalog.find((v) => v.id === 'seifullin')!;
  assert.deepEqual(realWindows(museum, '2026-12-05'), [[600, 1080]]);
  assert.deepEqual(realWindows(museum, '2026-12-07'), []);
  const manuscript = catalog.find((v) => v.id === 'manuscripts')!;
  assert.ok(realWindows(manuscript, '2026-12-04')!.length === 2);
  const unknown = catalog.find(
    (v) => v.hours === null && v.access_type === 'walk_in',
  )!;
  const result = planReal([unknown], {
    date: '2026-12-05',
    start: 600,
    budget: 120,
    tags: unknown.tags,
    origin: unknown,
  });
  assert.deepEqual(result.stops, []);
  assert.equal(result.reasons[unknown.id].code, 'unverified');
});
test('the two modes on the shared map and the legacy pedestrian tour expose the correct guide scope', () => {
  assert.equal(routeContext('/city', undefined, 'case'), 'walk');
  assert.equal(routeContext('/city', undefined, 'real'), 'city');
  assert.equal(routeContext('/explore'), 'city');
});
