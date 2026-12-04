import { strict as assert } from 'node:assert';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

// src/miniature/scene.ts imports this file; an empty or truncated copy breaks the
// web build for every route, so the release must never ship one.
const file = join(__dirname, '../src/miniature/districts.json');

test('данные 3D-миниатюры не пусты и содержат оба района', () => {
  assert.ok(statSync(file).size > 1000, 'districts.json пуст или обрезан');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  for (const id of ['left', 'right']) {
    const d = data[id];
    assert.ok(d, `нет района ${id}`);
    assert.ok(Array.isArray(d.buildings) && d.buildings.length > 100, `${id}: нет зданий`);
    assert.ok(Array.isArray(d.venues) && d.venues.length > 0, `${id}: нет мест`);
    assert.equal(d.size.length, 2);
  }
});

test('модуль сцены строит кадр левого берега', async () => {
  const { frame, districtVenues } = await import('../src/miniature/scene');
  const f = frame('left', 0.5, 800, 500, { accent: () => 'match' });
  assert.ok(f.solids.length > 100);
  for (const id of districtVenues.left) assert.ok(f.anchors[id], `нет метки ${id}`);
});
