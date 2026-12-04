import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cityGuideFacts,
  distance,
  directions,
  initialCity,
  kilometer,
  leg,
  places,
  project,
  recommended,
  restoreCity,
  recommendRemaining,
  arrive,
  walkingMinutes,
  type Theme,
} from '../src/city/model';
import network from '../src/city/walks.json';
import basemap from '../src/city/basemap.json';

test('seven sourced city markers, multilingual place descriptions and offline map coverage', () => {
  assert.equal(places.length, 7);
  assert.equal(new Set(places.map((v) => v.id)).size, 7);
  for (const v of places) {
    for (const lang of ['ru', 'kk', 'en'] as const) {
      assert.ok(v.name[lang]);
      assert.ok(v.description[lang]);
    }
    const [x, y] = project(v.lat, v.lon);
    assert.ok(x > 0 && x < 1280 && y > 0 && y < 1024);
    assert.match(v.sourceUrl, /^https:\/\//);
  }
  for (const layer of Object.values(basemap))
    assert.ok(layer.startsWith('M') && layer.length > 100);
});
test('42 directed shortest walks start and end on public network approaches, cross real geography, and never use a straight connector as a leg', () => {
  assert.equal(Object.keys(network.paths).length, 42);
  const approaches: Record<string, { lat: number; lon: number; node: number }> =
    network.approaches;
  for (const from of places)
    for (const to of places) {
      if (to === from) continue;
      const path = leg(from.id, to.id);
      assert.ok(path.meters > 0 && path.geometry.length >= 3);
      for (const [id, point] of [
        [from.id, path.geometry[0]],
        [to.id, path.geometry.at(-1)!],
      ] as const) {
        const approach = approaches[id],
          projected = project(approach.lat, approach.lon);
        assert.ok(
          Math.hypot(projected[0] - point[0], projected[1] - point[1]) < 0.1,
        );
      }
      const geometryMeters = path.geometry
        .slice(1)
        .reduce(
          (sum, v, i) =>
            sum +
            Math.hypot(v[0] - path.geometry[i][0], v[1] - path.geometry[i][1]) *
              5.997,
          0,
        );
      assert.ok(Math.abs(geometryMeters - path.meters) < path.meters * 0.025);
    }
  assert.ok(leg('bayterek', 'peace').meters > 3000);
});
test('recommendation exhaustively minimizes street distance from each start across every theme', () => {
  for (const s of places)
    for (const theme of ['all', 'music', 'architecture', 'museum'] as Theme[]) {
      const ids = places
        .filter((v) => v !== s && (theme === 'all' || theme === v.category))
        .map((v) => v.id);
      const candidates =
        ids.length > 1
          ? ids.flatMap((a) =>
              ids.filter((b) => b !== a).map((b) => [s.id, a, b]),
            )
          : ids.map((a) => [s.id, a]);
      const best = candidates.sort(
        (a, b) =>
          distance(a) - distance(b) || a.join('/').localeCompare(b.join('/')),
      )[0];
      assert.deepEqual(recommended(s.id, theme), best);
    }
  assert.deepEqual(initialCity.stopIds, ['bayterek', 'gallery', 'opera']);
  const geometryDistance = initialCity.stopIds
    .slice(1)
    .flatMap((to, i) => {
      const coords = leg(initialCity.stopIds[i], to).geometry;
      return coords
        .slice(1)
        .map(
          ([x, y], j) => Math.hypot(x - coords[j][0], y - coords[j][1]) * 5.997,
        );
    })
    .reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(distance(initialCity.stopIds) - geometryDistance) < 20);
});
test('restored state, directional link order and contextual guide follow the selected city', () => {
  const route = {
    selectedId: 'national',
    stopIds: ['opera', 'peace', 'national'],
    theme: 'museum',
    visitedIds: [],
  } as const;
  const state = restoreCity(route);
  assert.deepEqual(state, route);
  assert.deepEqual(
    restoreCity({ ...route, stopIds: ['national', 'national'] }),
    initialCity,
  );
  assert.deepEqual(restoreCity({ ...route, stopIds: [] }), initialCity);
  const link = new URL(directions(route.stopIds));
  assert.equal(link.searchParams.get('travelmode'), 'walking');
  assert.equal(link.searchParams.get('origin'), '51.13546,71.410661');
  assert.equal(link.searchParams.get('waypoints'), '51.123131,71.463496');
  assert.equal(link.searchParams.get('destination'), '51.118105,71.469506');
  assert.match(cityGuideFacts('kk', state), /Ұлттық музей/);
  assert.match(cityGuideFacts('en', state), /museum/);
  assert.match(
    cityGuideFacts('ru', state),
    new RegExp(String(distance(route.stopIds))),
  );
  assert.equal(kilometer(1234, 'en'), '1.23 km');
});

test('city live walk persists its prefix, updates remaining recommendations and confirms each arrival once', () => {
  let state = arrive(initialCity);
  assert.deepEqual(state.visitedIds, ['bayterek']);
  state = arrive(state);
  assert.deepEqual(state.visitedIds, ['bayterek', 'gallery']);
  const restored = restoreCity(JSON.parse(JSON.stringify(state)));
  state = recommendRemaining({ ...restored, theme: 'music' });
  assert.deepEqual(state.stopIds.slice(0, 2), ['bayterek', 'gallery']);
  assert.deepEqual(state.visitedIds, restored.visitedIds);
  assert.equal(new Set(state.stopIds).size, state.stopIds.length);
  while (state.visitedIds.length < state.stopIds.length) state = arrive(state);
  assert.deepEqual(arrive(state), state);
  assert.equal(walkingMinutes(75), 1);
  assert.equal(walkingMinutes(76), 2);
  assert.equal(walkingMinutes(distance(initialCity.stopIds)), 36);
});
