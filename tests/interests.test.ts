import assert from 'node:assert/strict';
import test from 'node:test';
import { fresh, decodeWalk, applyParams } from '../src/state/model';
import { selectedThemes, solve } from '../src/domain';
import { reference } from '../experiments/oracle';

test('Two interests admit a full visit for either theme and preserve the exact order', () => {
  const walk = fresh(), params = {...walk.params, budget:100, additionalInterests:['ремёсла']};
  const r = solve(walk.data, params);
  assert.deepEqual(r.stops.map(s=>s.id), ['C','B','A']);
  assert.deepEqual(reference(walk.data,params).result.stops, r.stops);
  const saved = decodeWalk(JSON.stringify({version:1,walk:applyParams(walk,params)}));
  assert.deepEqual(selectedThemes(saved.params), ['музыка','ремёсла']);
  assert.deepEqual(selectedThemes(decodeWalk(JSON.stringify({version:1,walk})).params), ['музыка']);
});
