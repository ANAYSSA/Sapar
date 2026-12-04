// Builds the data for the 3D city miniature from map data already in the repository:
// OpenStreetMap building footprints, parks, water and streets (src/city/basemap.json)
// and the verified venue catalogue. Run: npx tsx scripts/build-miniature.ts
// Output: src/miniature/districts.json. Nothing here is invented: every outline and
// every venue position comes from those files. Building heights are not in the data,
// so the miniature gives them stylised heights (see `floors`).
import fs from 'node:fs';
import path from 'node:path';
import basemap from '../src/city/basemap.json';
import { catalog } from '../src/city/catalog-model';
import { project } from '../src/city/model';

type P = [number, number];
type District = { id: string; x0: number; y0: number; x1: number; y1: number };
// Windows in map units (about 6 m each). The left bank holds the ceremonial axis;
// the right bank the old town of Akmola.
const districts: District[] = [
  { id: 'left', x0: 200, y0: 255, x1: 1090, y1: 905 },
  { id: 'right', x0: 150, y0: 0, x1: 640, y1: 360 },
];
const SCALE = 0.22; // world units per map unit: a 900-unit window becomes about 200 wide

function rings(d: string): P[][] {
  const out: P[][] = [];
  for (const part of d.split('M').slice(1)) {
    const nums = part.replace(/Z/g, ' ').trim().split(/[\s,]+/).map(Number);
    const ring: P[] = [];
    for (let i = 0; i + 1 < nums.length; i += 2) ring.push([nums[i], nums[i + 1]]);
    if (ring.length) out.push(ring);
  }
  return out;
}
const area = (r: P[]) => {
  let s = 0;
  for (let i = 0; i < r.length; i++) {
    const [a, b] = r[i], [c, d] = r[(i + 1) % r.length];
    s += a * d - b * c;
  }
  return s / 2;
};
function inside(p: P, r: P[]) {
  let hit = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
function simplify(r: P[], tol: number): P[] {
  if (r.length < 5) return r;
  const keep: boolean[] = Array.from({ length: r.length }, () => false);
  keep[0] = keep[r.length - 1] = true;
  const stack: [number, number][] = [[0, r.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let best = -1, far = 0;
    const [ax, ay] = r[a], [bx, by] = r[b];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    for (let i = a + 1; i < b; i++) {
      const dist = Math.abs((bx - ax) * (ay - r[i][1]) - (ax - r[i][0]) * (by - ay)) / len;
      if (dist > far) {
        far = dist;
        best = i;
      }
    }
    if (far > tol && best > 0) {
      keep[best] = true;
      stack.push([a, best], [best, b]);
    }
  }
  return r.filter((_, i) => keep[i]);
}
// Deterministic 0..1 noise so that a rebuild gives the same skyline.
const noise = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const round = (v: number) => Math.round(v * 10) / 10;
const within = (p: P, d: District, m = 0) => p[0] >= d.x0 - m && p[0] <= d.x1 + m && p[1] >= d.y0 - m && p[1] <= d.y1 + m;

const buildingRings = rings(basemap.buildings);
const greenRings = rings(basemap.green);
const waterRings = rings(basemap.water);
const lines = (d: string) => rings(d);

const venues = catalog.map((v) => {
  const [x, y] = project(v.lat, v.lng);
  return { id: v.id, x, y };
});

const result: Record<string, unknown> = {};
for (const d of districts) {
  const cx = (d.x0 + d.x1) / 2, cy = (d.y0 + d.y1) / 2;
  const w = (p: P): P => [round((p[0] - cx) * SCALE), round((p[1] - cy) * SCALE)];
  // Buildings: outer rings inside the window; a ring inside another is its courtyard.
  const candidates = buildingRings
    .filter((r) => r.length >= 3 && r.every((p) => within(p, d)))
    .map((r) => ({ r, a: Math.abs(area(r)) }))
    .filter((b) => b.a >= 4)
    .sort((a, b) => b.a - a.a);
  const outers: { r: P[]; a: number; holes: P[][] }[] = [];
  for (const c of candidates) {
    const host = outers.find((o) => o.a > c.a && inside(c.r[0], o.r) && inside(c.r[Math.floor(c.r.length / 2)], o.r));
    if (host) host.holes.push(c.r);
    else outers.push({ ...c, holes: [] });
  }
  const venueIds = venues.filter((v) => within([v.x, v.y], d, -4)).map((v) => v.id);
  // The venue's own footprint is drawn by its landmark model instead.
  const owners = new Map<string, string>();
  for (const v of venues.filter((v) => venueIds.includes(v.id)))
    for (const o of outers) if (inside([v.x, v.y], o.r)) owners.set(v.id, String(outers.indexOf(o)));
  const buildings = outers.map((o, i) => {
    const c = o.r.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]).map((v) => v / o.r.length) as P;
    const metres2 = o.a * 36;
    // Stylised: larger footprints read taller; noise breaks up rows of equal blocks.
    const floors = Math.min(18, Math.max(2, Math.round(2 + Math.sqrt(metres2) / 9 + noise(c[0], c[1]) * 6)));
    const owner = [...owners.entries()].find(([, idx]) => idx === String(i))?.[0];
    return {
      o: simplify(o.r, 0.35).map(w).flat(),
      h: o.holes.filter((hole) => Math.abs(area(hole)) > 6).map((hole) => simplify(hole, 0.35).map(w).flat()),
      f: floors,
      v: owner ?? undefined,
    };
  });
  const clipPoly = (r: P[]) => r.some((p) => within(p, d, 40));
  const green = greenRings.filter((r) => r.length >= 3 && clipPoly(r) && Math.abs(area(r)) > 20).map((r) => simplify(r, 0.8).map(w).flat());
  const water = waterRings.filter((r) => r.length >= 3 && clipPoly(r)).map((r) => simplify(r, 0.5).map(w).flat());
  const keepLine = (r: P[]) => r.some((p) => within(p, d, 10));
  const length = (r: P[]) => r.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0), 0);
  const pack = (src: string, tol: number, min = 0) =>
    lines(src).filter((r) => keepLine(r) && length(r) >= min).map((r) => simplify(r, tol).map(w).flat());
  // Trees: a regular jitter inside parks, thinned to keep the scene light.
  const trees: number[] = [];
  for (const r of greenRings.filter((r) => r.length >= 3 && r.every((p) => within(p, d)) && Math.abs(area(r)) > 60)) {
    const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 9)
      for (let y = Math.min(...ys); y < Math.max(...ys); y += 9) {
        const p: P = [x + noise(x, y) * 6, y + noise(y, x) * 6];
        if (inside(p, r) && noise(p[1], p[0]) > 0.45) trees.push(...w(p));
      }
  }
  result[d.id] = {
    scale: SCALE,
    center: [cx, cy],
    size: [round((d.x1 - d.x0) * SCALE), round((d.y1 - d.y0) * SCALE)],
    venues: venueIds,
    buildings,
    green,
    water,
    roads: pack(basemap.roads + basemap.arteries, 0.4),
    streets: pack(basemap.streets, 0.8, 6),
    paths: pack(basemap.paths, 1.2, 25),
    trees,
  };
  console.log(d.id, 'buildings', buildings.length, 'venues', venueIds.length, 'trees', trees.length / 2);
}
const file = path.join(__dirname, '../src/miniature/districts.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(result));
console.log('wrote', file, Math.round(fs.statSync(file).size / 1024), 'KB');
