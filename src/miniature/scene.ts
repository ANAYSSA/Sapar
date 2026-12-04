// Geometry for the Astana miniature. It reuses the quarter's mesh engine (faces, light,
// painter's order) and adds what a real city needs: map footprints extruded into blocks,
// a camera fitted to any district, and landmark models placed at catalogue coordinates.
import raw from './districts.json';
import { catalog } from '../city/catalog-model';
import { project as toMap } from '../city/model';
import { chamfer, face, meshPaths, model, pathFrom, ring, slab, tint, turned } from '../ui/quarter/mesh';
import type { Model, UV, V3, XZ } from '../ui/quarter/mesh';

export type DistrictId = 'left' | 'right';
type RawBuilding = { o: number[]; h: number[][]; f: number; v?: string };
type RawDistrict = {
  scale: number;
  center: [number, number];
  size: [number, number];
  venues: string[];
  buildings: RawBuilding[];
  green: number[][];
  water: number[][];
  roads: number[][];
  streets: number[][];
  paths: number[][];
  trees: number[];
};
const districts = raw as unknown as Record<DistrictId, RawDistrict>;
// A venue sits in one district only, even where the two windows overlap.
const seen = new Set<string>();
export const districtVenues: Record<DistrictId, string[]> = { left: [], right: [] };
for (const id of ['left', 'right'] as const)
  for (const v of districts[id].venues)
    if (!seen.has(v)) {
      seen.add(v);
      districtVenues[id].push(v);
    }

// Heights: one storey is 3 m; the miniature doubles vertical scale so blocks read at
// a glance. Map units are about 6 m, so a metre is SCALE / 6 world units.
const metre = (d: RawDistrict) => (d.scale / 6) * 2;
const pairs = (flat: number[]): XZ[] => {
  const out: XZ[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
};
export function toWorld(id: DistrictId, x: number, y: number): XZ {
  const d = districts[id];
  return [(x - d.center[0]) * d.scale, (y - d.center[1]) * d.scale];
}
export function venueWorld(id: DistrictId, venueId: string): XZ {
  const v = catalog.find((c) => c.id === venueId)!;
  const [x, y] = toMap(v.lat, v.lng);
  return toWorld(id, x, y);
}

export type Camera = ReturnType<typeof camera>;
// The quarter's camera (same elevation, lens and light), fitted to a district plate.
export function camera(angle: number, width: number, height: number, half: XZ, top: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    el = 0.62,
    ce = Math.cos(el),
    se = Math.sin(el),
    f = 780;
  const view: V3 = [-s * ce, se, c * ce];
  const depth = (p: V3) => p[0] * view[0] + p[1] * view[1] + p[2] * view[2];
  function screen(p: V3): UV {
    const z = -s * p[0] + c * p[2],
      k = f / (f - depth(p));
    return { x: (p[0] * c + p[2] * s) * k, y: (z * se - p[1] * ce) * k };
  }
  const env: V3[] = [];
  for (const x of [-half[0], half[0]]) for (const z of [-half[1], half[1]]) for (const y of [-5, top]) env.push([x, y, z]);
  const pts = env.map(screen);
  const left = Math.min(...pts.map((p) => p.x)),
    right = Math.max(...pts.map((p) => p.x)),
    up = Math.min(...pts.map((p) => p.y)),
    down = Math.max(...pts.map((p) => p.y));
  const pad = width < 500 ? 8 : 18;
  const scale = Math.min((width - pad * 2) / (right - left), (height - pad * 2) / (down - up));
  const cx = (width - scale * (right + left)) / 2,
    cy = (height - scale * (down + up)) / 2;
  const project = (p: V3): UV => {
    const q = screen(p);
    return { x: q.x * scale + cx, y: q.y * scale + cy };
  };
  return { project, depth, view, scale };
}

// Landmark silhouettes. Heights follow the published height of each structure where
// it is well known (Baiterek 97 m, the Palace of Peace 62 m), otherwise a stylised one.
const ivory = '#F5E4BC',
  stone = '#E1C597',
  gold = '#E9BA66',
  teal = '#2A8079';
type Landmark = (m: Model, k: number, footprint: XZ[] | undefined) => void;
function centre(points: XZ[]): XZ {
  const s = points.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
  return [s[0] / points.length, s[1] / points.length];
}
function shrink(points: XZ[], k: number): XZ[] {
  const [x, z] = centre(points);
  return points.map((p) => [x + (p[0] - x) * k, z + (p[1] - z) * k]);
}
function minaret(m: Model, x: number, z: number, h: number, r: number) {
  turned(m, x, z, [[0, r], [h * 0.86, r * 0.8], [h * 0.88, r * 1.25], [h * 0.9, r * 0.8], [h, 0.02]], 8, [ivory, ivory, gold, teal]);
}
const landmarks: Record<string, Landmark> = {
  bayterek(m, k) {
    const { x, z } = m,
      h = 97 * k;
    slab(m, ring(x, z, 2.2, 2.2, 12), 0, 0.35, stone, ivory);
    turned(m, x, z, [[0.35, 0.75], [h * 0.5, 0.45], [h * 0.66, 0.7], [h * 0.78, 1.6]], 12, [ivory, ivory, ivory, '#F3EBD8']);
    turned(m, x, z, [[h * 0.78, 1.6], [h * 0.84, 1.85], [h * 0.92, 1.6], [h * 0.97, 0.9], [h, 0.05]], 14, [gold, gold, gold, gold]);
  },
  peace(m, k, fp) {
    // Drawn half as large again as its 62 m base, so that it reads at city scale.
    const base = shrink(fp ?? ring(m.x, m.z, 1.6, 1.6, 4, Math.PI / 4), 1.5);
    const [x, z] = centre(base);
    // The pyramid is as tall as it is wide; it keeps that ratio rather than the 1.7 lift.
    const width = Math.max(...base.map((p) => Math.hypot(p[0] - x, p[1] - z))) * Math.SQRT2;
    const h = Math.max(width * 1.25, 3);
    slab(m, base, 0, 0.3, stone, ivory);
    const mid = shrink(base, 0.92);
    for (let i = 0; i < mid.length; i++) {
      const j = (i + 1) % mid.length;
      face(m, [[mid[j][0], 0.3, mid[j][1]], [mid[i][0], 0.3, mid[i][1]], [x, h * 0.86, z]], i % 2 ? '#D9C7A0' : '#C9B590');
    }
    const cap = shrink(mid, 0.14).map((p): V3 => [p[0], h * 0.86, p[1]]);
    for (let i = 0; i < cap.length; i++) {
      const j = (i + 1) % cap.length;
      face(m, [cap[j], cap[i], [x, h, z]], i % 2 ? '#BFE0E2' : '#8FC3C6');
    }
    void k;
  },
  'hazret-sultan'(m, k, fp) {
    const base = fp ?? ring(m.x, m.z, 3, 3, 8);
    const [x, z] = centre(base);
    slab(m, base, 0, 12 * k, ivory, '#F7EEDA');
    const r = Math.min(...base.map((p) => Math.hypot(p[0] - x, p[1] - z))) * 0.62,
      y = 12 * k;
    turned(m, x, z, [[y, r], [y + r * 0.45, r], [y + r * 0.9, r * 0.96], [y + r * 1.35, r * 0.72], [y + r * 1.7, r * 0.3], [y + r * 1.95, 0.05]], 16, [ivory, teal, teal, teal, gold]);
    const reach = Math.max(...base.map((p) => Math.hypot(p[0] - x, p[1] - z))) * 0.82;
    for (const a of [0.25, 0.75, 1.25, 1.75])
      minaret(m, x + Math.cos(a * Math.PI) * reach, z + Math.sin(a * Math.PI) * reach, 77 * k, 0.32);
  },
  'nur-astana'(m, k, fp) {
    const base = fp ?? ring(m.x, m.z, 2.2, 2.2, 8);
    const [x, z] = centre(base);
    slab(m, base, 0, 10 * k, ivory, '#F7EEDA');
    const r = Math.min(...base.map((p) => Math.hypot(p[0] - x, p[1] - z))) * 0.66,
      y = 10 * k;
    turned(m, x, z, [[y, r], [y + r * 0.4, r], [y + r * 1.0, r * 0.8], [y + r * 1.4, r * 0.32], [y + r * 1.6, 0.05]], 14, [ivory, gold, gold, gold]);
    const reach = Math.max(...base.map((p) => Math.hypot(p[0] - x, p[1] - z))) * 0.9;
    minaret(m, x + reach, z, 63 * k, 0.28);
  },
  'kazakh-eli'(m, k) {
    const { x, z } = m;
    slab(m, ring(x, z, 1.5, 1.5, 4, Math.PI / 4), 0, 0.5, stone, ivory);
    turned(m, x, z, [[0.5, 0.6], [91 * k * 0.9, 0.42], [91 * k * 0.93, 0.95], [91 * k, 0.05]], 10, [ivory, ivory, gold]);
  },
  'mangilik-arch'(m, k, fp) {
    const base = fp ?? ring(m.x, m.z, 2, 1, 4, Math.PI / 4);
    const [x, z] = centre(base);
    const w = Math.max(...base.map((p) => Math.abs(p[0] - x))) * 0.9,
      d = Math.max(...base.map((p) => Math.abs(p[1] - z))) * 0.6;
    const h = 62 * k;
    for (const side of [-1, 1]) slab(m, chamfer(x + side * w * 0.72, z, w * 0.5, d * 2, 0.1), 0, h, ivory, '#F7EEDA');
    slab(m, chamfer(x, z, w * 2, d * 2, 0.1), h * 0.74, h, ivory, gold);
  },
};
export const hasModel = (id: string) => id in landmarks;

export type Paint = { d: string; fill: string; stroke?: string; rule?: 'evenodd' };
export type Frame = {
  plate: Paint[]; // pedestal sides and top
  clip: string; // the plate's top outline, for flat layers
  water: string;
  green: string;
  roads: string;
  streets: string;
  paths: string;
  trees: string;
  treeTops: string;
  solids: Paint[]; // buildings and landmarks in painter's order
  anchors: Record<string, UV>; // top of each venue in screen coordinates
  width: number; // pixels per world unit, for the stroke scale
  bounds: { x0: number; y0: number; x1: number; y1: number }; // the plate on screen
};
const line = (cam: Camera, pts: XZ[], y = 0) => pathFrom(pts.map((p) => cam.project([p[0], y, p[1]])), false);
const poly = (cam: Camera, pts: XZ[], y = 0) => pathFrom(pts.map((p) => cam.project([p[0], y, p[1]])));
const area = (r: XZ[]) => r.reduce((s, p, i) => {
  const q = r[(i + 1) % r.length];
  return s + p[0] * q[1] - p[1] * q[0];
}, 0) / 2;

export function frame(
  id: DistrictId,
  angle: number,
  width: number,
  height: number,
  options: { accent: (venueId: string) => 'selected' | 'match' | 'dim'; flat?: boolean },
): Frame {
  const d = districts[id],
    k = metre(d);
  const half: XZ = [d.size[0] / 2 + 3, d.size[1] / 2 + 3];
  const cam = camera(angle, width, height, half, 7.5);
  // Pedestal: the same two-step stone plinth as the training quarter.
  const plinth = model();
  const outline = chamfer(0, 0, half[0] * 2, half[1] * 2, 3);
  slab(plinth, chamfer(0, 0, half[0] * 2 + 3, half[1] * 2 + 3, 4), -4.2, -1.6, '#B99B72', '#D6BC8F');
  slab(plinth, outline, -1.6, 0, '#C9AE85', '#EFE6CF');
  const plate = meshPaths(plinth, cam).map((p) => ({ d: p.d, fill: p.color, stroke: p.color }));
  const venues = new Set(districtVenues[id]);
  const view = cam.view;
  const lx = -0.52,
    lz = 0.29;
  type Item = { depth: number; paints: Paint[] };
  const items: Item[] = [];
  const anchors: Record<string, UV> = {};
  const footprints: Record<string, XZ[]> = {};
  for (const b of d.buildings) {
    let o = pairs(b.o);
    if (o.length < 3) continue;
    if (b.v && venues.has(b.v) && hasModel(b.v)) {
      footprints[b.v] = o;
      continue;
    }
    if (area(o) < 0) o = [...o].reverse();
    const venue = b.v && venues.has(b.v) ? b.v : undefined;
    const accent = venue ? options.accent(venue) : undefined;
    const h = Math.max(2, b.f) * 3 * k + (venue ? 0.4 : 0);
    let wall = '#E6D6B4',
      roof = '#F4ECD9';
    if (accent) [wall, roof] = { selected: ['#0E6E60', '#58A896'], match: ['#E2B867', '#F3D894'], dim: ['#D9C9A5', '#E9DCBE'] }[accent];
    let lit = '',
      shade = '';
    const c = centre(o);
    for (let i = 0; i < o.length; i++) {
      const a = o[i],
        n = o[(i + 1) % o.length];
      // Outward normal of a counter-clockwise ring in X/Z (Z grows south).
      const ex = n[0] - a[0],
        ez = n[1] - a[1];
      const len = Math.hypot(ex, ez) || 1;
      const nx = ez / len,
        nz = -ex / len;
      if (nx * view[0] + nz * view[2] <= 0) continue;
      const quad = pathFrom([
        cam.project([a[0], 0, a[1]]),
        cam.project([n[0], 0, n[1]]),
        cam.project([n[0], h, n[1]]),
        cam.project([a[0], h, a[1]]),
      ]);
      if (nx * lx + nz * lz > -0.1) lit += quad;
      else shade += quad;
    }
    let top = poly(cam, o, h);
    for (const hole of b.h) top += poly(cam, pairs(hole), h);
    const paints: Paint[] = [];
    if (shade) paints.push({ d: shade, fill: tint(wall, 0.8), stroke: tint(wall, 0.72) });
    if (lit) paints.push({ d: lit, fill: tint(wall, 1.02), stroke: tint(wall, 0.86) });
    paints.push({ d: top, fill: roof, stroke: tint(roof, 0.82), rule: 'evenodd' });
    items.push({ depth: cam.depth([c[0], h / 2, c[1]]), paints });
    if (venue) anchors[venue] = cam.project([c[0], h, c[1]]);
  }
  for (const v of venues) {
    const [x, z] = venueWorld(id, v);
    if (hasModel(v)) {
      const m = model(x, z, v);
      // Landmarks are drawn 1.7 times taller than the blocks around them so that they read.
      landmarks[v](m, k * 1.7, footprints[v]);
      const top = Math.max(...m.faces.flatMap((f) => f.points.map((p) => p[1])));
      const accent = options.accent(v);
      const paints = meshPaths(m, cam, accent === 'dim').map((p) => ({
        d: p.d,
        fill: accent === 'selected' ? tint(p.color, 0.92) : p.color,
        stroke: accent === 'selected' ? '#0E6E60' : p.color,
      }));
      items.push({ depth: cam.depth([x, top * 0.35, z]), paints });
      anchors[v] = cam.project([x, top, z]);
    } else if (!anchors[v]) anchors[v] = cam.project([x, 0.6, z]);
  }
  items.sort((a, b) => a.depth - b.depth);
  // Trees: a trunk dot and a canopy disc, drawn as two merged paths under the blocks.
  let trees = '',
    treeTops = '';
  const r = Math.max(0.9, cam.scale * 0.55);
  for (let i = 0; i + 1 < d.trees.length; i += 2) {
    const p = cam.project([d.trees[i], 0.7, d.trees[i + 1]]);
    const g = cam.project([d.trees[i], 0, d.trees[i + 1]]);
    trees += `M${(g.x + r * 0.35).toFixed(1)} ${(g.y + r * 0.2).toFixed(1)}a${r.toFixed(1)} ${(r * 0.5).toFixed(1)} 0 1 0 0.1 0Z`;
    treeTops += `M${(p.x - r).toFixed(1)} ${p.y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;
  }
  const join = (list: number[][], closed: boolean) =>
    list.map((l) => (closed ? poly(cam, pairs(l)) : line(cam, pairs(l)))).join('');
  const corners = outline.flatMap((p) => [cam.project([p[0], 0, p[1]]), cam.project([p[0], -4.2, p[1]])]);
  const xs = corners.map((p) => p.x),
    ys = corners.map((p) => p.y);
  return {
    bounds: { x0: Math.min(...xs), y0: Math.min(...ys) - 30, x1: Math.max(...xs), y1: Math.max(...ys) },
    plate,
    clip: poly(cam, outline, 0),
    water: join(d.water, true),
    green: join(d.green, true),
    roads: join(d.roads, false),
    streets: join(d.streets, false),
    paths: join(d.paths, false),
    trees,
    treeTops,
    solids: items.flatMap((i) => i.paints),
    anchors,
    width: cam.scale,
  };
}
// A walking leg from the network, lifted just above the ground.
export function routeLine(id: DistrictId, cam: Camera, geometry: number[][]) {
  return line(cam, geometry.map(([x, y]) => toWorld(id, x, y)), 0.15);
}
export const worldLine = (cam: Camera, pts: XZ[]) => line(cam, pts, 0.15);
export function districtCamera(id: DistrictId, angle: number, width: number, height: number) {
  const d = districts[id];
  return camera(angle, width, height, [d.size[0] / 2 + 3, d.size[1] / 2 + 3], 7.5);
}
export const districtSize = (id: DistrictId) => districts[id].size;
