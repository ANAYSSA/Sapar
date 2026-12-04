import type { Venue } from '../../domain/types';
import { building, gateway, tree, type Style } from './architecture';
import { box, chamfer, model, ring, slab, turned, shadowOutline } from './mesh';
import type { XZ, Model } from './mesh';

export interface Lot {
  id: string;
  name: string;
  style: Style;
  x: number;
  z: number;
  door: XZ;
  roof: number;
  available: boolean;
}
const types: Style[] = ['dome', 'courtyard', 'archive', 'pyramid'];
const heights: Record<Style, number> = { dome: 37.2, courtyard: 17, archive: 22, pyramid: 32.5 };
const original: Record<string, readonly [number, number, Style]> = {
  A: [-47, -29, 'dome'],
  B: [48, 31, 'courtyard'],
  C: [-47, 31, 'archive'],
  D: [48, -29, 'pyramid'],
};
export function layout(venues: Venue[]): Lot[] {
  const canonical = venues.every((v) => Object.hasOwn(original, v.id));
  const columns = Math.ceil(venues.length / 2);
  return venues.map((v, i) => {
    let x: number, z: number, style: Style;
    if (canonical) {
      [x, z, style] = original[v.id];
    } else {
      const row = i < columns ? 0 : 1,
        n = row ? venues.length - columns : columns,
        j = row ? i - columns : i;
      x = n === 1 ? -47 : -74 + (j * 148) / (n - 1);
      z = row ? 30 : -29;
      style = types[i % types.length];
    }
    const door: XZ = [x, z < 0 ? -10 : 49];
    return { id: v.id, name: v.name, style, x, z, door, roof: heights[style], available: v.available };
  });
}
export const entry: XZ = [0, 53];
const bronzeColor = '#AA8B55';
function frustumHedge(m: Model, x: number, z: number) {
  slab(m, chamfer(x, z, 3.4, 9.4, 0.8), 1.28, 2.4, '#637E56', '#789364');
  slab(m, chamfer(x, z, 2.8, 8.7, 0.8), 2.4, 2.65, '#799462', '#899D6C');
}
export function construct(lots: Lot[]) {
  const base = model(),
    ground = model();
  const outline = chamfer(0, 0, 204, 125, 12);
  slab(base, chamfer(0, 0, 199, 120, 11), -8.5, -6.8, '#90795A', '#D6B88C');
  slab(base, outline, -6.8, -5.2, '#AE8959', '#D0B185');
  slab(base, outline, -5.2, -1.3, '#D9C29A', '#EDDCBD');
  slab(base, outline, -1.3, 0, '#F3E5C8', '#DFCBA5');
  // A perimeter sidewalk and four enclosed garden terraces distinguish the avenues and the plots.
  slab(ground, chamfer(0, 0, 198, 119, 10), 0, 0.12, '#DDCBA7', '#EFE1BC');
  slab(ground, chamfer(0, 0, 187, 108, 9), 0.12, 0.21, '#C6AF86', '#D6BF97');
  for (const side of [-1, 1])
    for (const row of [-1, 1]) {
      slab(ground, chamfer(side * 49, row * 30, 82, 41, 5), 0.21, 0.68, '#DBCB9F', '#E6D6B3');
      slab(ground, chamfer(side * 49, row * 30, 79.8, 38.8, 4.8), 0.68, 0.75, '#B6BC8B', '#ADB589');
    }
  // Broad promenades connect actual entrances. Small inlays mark the central square.
  box(ground, 0, 0, 9, 109, 0.21, 0.07, '#E5D3AD', '#F0E0BD');
  box(ground, 0, -1, 189, 12, 0.21, 0.09, '#D4BE96', '#EAD8B0');
  for (const z of [-10, 13]) box(ground, 0, z, 177, 4.8, 0.74, 0.08, '#BFAC88', '#EADBBB');
  for (const x of [-86, 86])
    for (const z of [-30, 30]) {
      box(ground, x, z, 3.7, 29, 0.75, 0.07, '#ADBF9C', '#BAC294');
    }
  for (const l of lots.filter((site) => site.z > 0)) {
    box(ground, l.x - 23, 19.6, 4.5, 62, 0.76, 0.08, '#C4AB7D', '#E4D4AE');
    box(ground, l.x - 10, 49, 25, 4.5, 0.76, 0.08, '#C4AB7D', '#E4D4AE');
  }
  // Small limestone joints reveal the scale of the paths between terraces.
  for (let x = -86; x <= 86; x += 6) box(ground, x, -1, 0.2, 10.5, 0.305, 0.02, '#C5B28F');
  for (let z = -44; z <= 46; z += 6) box(ground, 0, z, 7.4, 0.18, 0.305, 0.025, '#C5B28F');
  // Reflecting canals with brass edges line the quiet gallery garden.
  for (const x of [-26, 27]) {
    slab(ground, chamfer(x, -32, 4.6, 26, 1), 0.75, 1.1, '#BBA574', '#E9D7A7');
    slab(ground, chamfer(x, -32, 3.5, 24.8, 0.65), 1.1, 1.14, '#638C83', '#79AA9C');
  }
  const objects: Model[] = lots.map((l) => building(l.style, l.id, l.x, l.z));
  objects.push(gateway(0, 55));
  const fountain = model(17, 0);
  turned(
    fountain,
    17,
    -1,
    [
      [0.3, 7.4],
      [0.7, 7.4],
      [1, 6.9],
    ],
    20,
    ['#C5A678', '#F5DBA9'],
  );
  slab(fountain, ring(17, -1, 5.9, 5.9, 20), 1, 1.18, '#ABC1A5', '#6FAFA9');
  turned(
    fountain,
    17,
    -1,
    [
      [1.18, 2.2],
      [2.5, 1.65],
      [3.2, 3.3],
      [3.7, 3.1],
    ],
    12,
    ['#BA9E6D', '#D8B77C', '#E7D19F'],
  );
  objects.push(fountain);
  const plantings: XZ[] = [
    [-83, -45],
    [-75, -47],
    [-63, -48],
    [72, -46],
    [81, -41],
    [-86, 35],
    [-83, 44],
    [-75, 46],
    [76, 45],
    [84, 39],
    [84, 25],
    [-17, -47],
    [-10, -46],
    [14, 46],
    [-13, 46],
  ];
  plantings.forEach(([x, z], i) => {
    if (lots.every((l) => Math.abs(l.x - x) > 21 || Math.abs(l.z - z) > 15))
      objects.push(tree(x, z, 8 + (i % 4), i % 3 !== 1));
  });
  // Low hedges anchor the avenue corners; benches and brass lamps give a human scale.
  for (const [x, z] of [
    [-76, -29],
    [74, -28],
    [-73, 25],
    [72, 25],
    [-30, -49],
    [31, -49],
  ] as XZ[]) {
    if (lots.some((l) => Math.abs(l.x - x) < 23 && Math.abs(l.z - z) < 14)) continue;
    const hedge = model(x, z);
    slab(hedge, chamfer(x, z, 3.9, 10, 1), 0.76, 1.28, '#C5AF83', '#D4BF94');
    frustumHedge(hedge, x, z);
    objects.push(hedge);
  }
  for (const [x, z] of [
    [-26, -6],
    [30, 7],
    [4, 30],
    [-64, 47],
    [65, -7],
  ] as XZ[]) {
    const bench = model(x, z);
    box(bench, x - 1.6, z, 0.6, 1.1, 0.45, 0.75, '#755D40');
    box(bench, x + 1.6, z, 0.6, 1.1, 0.45, 0.75, '#755D40');
    box(bench, x, z, 5.3, 1.4, 1.15, 0.45, '#865D39', '#BD8F5B');
    box(bench, x, z - 0.54, 5.3, 0.25, 1.6, 0.72, '#A77C4E');
    objects.push(bench);
  }
  for (const [x, z] of [
    [-28, 9],
    [29, -7],
    [-71, 43],
    [69, 11],
    [7, 43],
    [-5, -41],
  ] as XZ[]) {
    const lamp = model(x, z);
    turned(
      lamp,
      x,
      z,
      [
        [0.4, 0.58],
        [0.9, 0.6],
        [1.1, 0.32],
        [5.2, 0.18],
        [5.35, 0.65],
        [6.5, 0.72],
        [6.9, 0.22],
      ],
      6,
      ['#8B7956', '#A89463', '#746D51', bronzeColor, '#F3D987', '#A88A52'],
    );
    objects.push(lamp);
  }
  return { base, ground, objects, shadows: objects.map(shadowOutline) };
}
export function waypoints(a: XZ, b: XZ): XZ[] {
  if (a[1] === b[1]) return [a, b];
  if (a === entry || b === entry) {
    const other = a === entry ? b : a;
    const fromEntry: XZ[] =
      other[1] > 0 ? [entry, [other[0], entry[1]], other] : [entry, [0, other[1]], other];
    return a === entry ? fromEntry : fromEntry.reverse();
  }
  // Draw the approach along the side promenade. The model is schematic; the
  // time of the entire leg always comes from travel[from][to].
  const front = a[1] > 0 ? a : b,
    back = front === a ? b : a,
    side = front[0] - 23;
  const leg: XZ[] = [front, [side, front[1]], [side, back[1]], back];
  return front === a ? leg : leg.reverse();
}
