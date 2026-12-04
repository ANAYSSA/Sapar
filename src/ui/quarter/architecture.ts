import { box, chamfer, face, frustum, model, rectangle, ring, slab, turned } from './mesh';
import type { Model, V3, XZ } from './mesh';
export type Style = 'dome' | 'courtyard' | 'archive' | 'pyramid';
const ivory = '#F7E5BA',
  stone = '#E3C89B',
  bronze = '#BD8A47',
  gold = '#E9BA66',
  glass = '#498486',
  darkGlass = '#265552',
  tile = '#287F79';
const v = (x: number, y: number, z: number): V3 => [x, y, z];
function stepBase(m: Model, w: number, d: number) {
  const { x, z } = m;
  slab(m, chamfer(x, z, w + 3, d + 3, 2.4), 0, 1.3, '#BC9E77', '#E5CB9F');
  slab(m, chamfer(x, z, w + 1.6, d + 1.6, 1.8), 1.3, 2.2, '#C9AE85', ivory);
  slab(m, chamfer(x, z, w, d, 1.5), 2.2, 3, '#D2B68A', ivory);
}
// Arched cut-stone surround and an inset glazed opening on a vertical tangent plane.
function arch(
  m: Model,
  x: number,
  z: number,
  nx: number,
  nz: number,
  y: number,
  w: number,
  h: number,
  tone: string,
  offset = 0,
) {
  function draw(width: number, height: number, raise: number, material: string, push: number) {
    const outer: [number, number][] = [
      [-width / 2, 0],
      [-width / 2, height * 0.62],
      [-width * 0.4, height * 0.78],
      [-width * 0.21, height * 0.9],
      [0, height],
      [width * 0.21, height * 0.9],
      [width * 0.4, height * 0.78],
      [width / 2, height * 0.62],
      [width / 2, 0],
    ];
    const pts = outer.map(([t, k]) => v(x + nx * push - nz * t, y + raise + k, z + nz * push + nx * t));
    face(m, pts, material, false, offset + (push > 0.1 ? 2.1 : 0));
  }
  draw(w, h, 0, '#E6BE7B', 0.06);
  draw(w * 0.7, h * 0.83, 0.14, tone, 0.15);
}
function dome(m: Model) {
  const { x, z } = m,
    n = 18,
    angle = Math.PI / n;
  stepBase(m, 37, 33);
  turned(
    m,
    x,
    z,
    [
      [3, 15.2],
      [4.5, 15.2],
      [5, 14.4],
      [13.5, 14.4],
      [14.2, 15.2],
      [15.4, 15.2],
      [16, 14.3],
    ],
    n,
    [stone, ivory, '#F1D5A6', bronze, ivory, gold],
    angle,
  );
  turned(
    m,
    x,
    z,
    [
      [13.6, 15.25],
      [13.95, 15.25],
      [14.1, 15.3],
    ],
    n,
    ['#4F8C80', gold],
    angle,
  );
  for (let i = 0; i < n; i++) {
    const theta = (2 * Math.PI * (i + 1)) / n,
      nx = Math.cos(theta),
      nz = Math.sin(theta),
      r = 14.4 * Math.cos(Math.PI / n);
    arch(m, x + r * nx, z + r * nz, nx, nz, 5, 4.1, 7.8, i % 3 === 0 ? '#775331' : darkGlass, 3.2);
    const flute = (t: number, h: number, advance: number) =>
      v(x + (r + advance) * nx - nz * t, h, z + (r + advance) * nz + nx * t);
    face(
      m,
      [flute(-0.11, 5.24, 0.2), flute(-0.11, 10.7, 0.2), flute(0.11, 10.7, 0.2), flute(0.11, 5.24, 0.2)],
      '#C1A574',
      false,
      6.3,
    );
  }
  const profile: [number, number][] = [
    [16, 14.3],
    [17, 14.8],
    [19.5, 14.3],
    [22.8, 13],
    [26.6, 10.4],
    [29.5, 7.5],
    [31.7, 4.2],
    [32.6, 1.6],
  ];
  turned(
    m,
    x,
    z,
    profile,
    n,
    ['#235E58', '#277C74', '#388D83', '#49958B', '#4F9A8D', '#65A698', '#91B39C'],
    angle,
  );
  for (let i = 0; i < n; i += 2) {
    const a = angle + (2 * Math.PI * i) / n;
    for (let j = 1; j < profile.length; j++) {
      const strip = (a0: number, j0: number) => {
        const [h, r] = profile[j0];
        return v(x + (r + 0.12) * Math.cos(a0), h, z + (r + 0.12) * Math.sin(a0));
      };
      face(
        m,
        [strip(a + 0.018, j - 1), strip(a - 0.018, j - 1), strip(a - 0.018, j), strip(a + 0.018, j)],
        '#C5A56C',
        true,
        0.25,
      );
    }
  }
  turned(
    m,
    x,
    z,
    [
      [32.5, 2.2],
      [33.1, 2.5],
      [33.5, 1.7],
      [34.9, 1.6],
      [35.3, 2],
      [35.8, 1.55],
      [36.5, 0.45],
      [38, 0.12],
    ],
    12,
    [bronze, gold, '#6D8C79', bronze, gold, gold, bronze],
  );
  // An ochre terraced porch faces the central pedestrian lane.
  box(m, x, z + 15.2, 13, 5, 2, 1.4, stone, ivory);
}
function courtyard(m: Model) {
  const { x, z } = m;
  stepBase(m, 39, 27);
  const roof = (cx: number, cz: number, w: number, d: number, h: number) => {
    box(m, cx, cz, w, d, 3, h, '#D9A070', ivory);
    box(m, cx, cz, w + 0.6, d + 0.6, 3 + h - 0.9, 0.9, '#F0CE97', '#F0CF9C');
    box(m, cx, cz, w - 0.9, d - 0.9, 3 + h, 0.3, '#B49168', '#CFAD81');
  };
  roof(x, z - 9, 35, 6, 8.5);
  roof(x - 15, z + 1, 5.5, 16, 7.5);
  roof(x + 15, z + 1, 5.5, 16, 7.5);
  roof(x - 10, z + 9, 13, 5.8, 8.2);
  roof(x + 10, z + 9, 13, 5.8, 8.2);
  slab(m, ring(x, z - 1.5, 5.4, 4.2, 14), 3, 3.4, ivory, '#69A29A');
  // Monumental brick portal with an inlaid turquoise pointed arch.
  box(m, x, z + 9, 11.4, 6.4, 3, 13.2, '#D49A66', '#E7C596');
  box(m, x, z + 9, 12, 6.9, 15.1, 1.3, ivory, stone);
  arch(m, x, z + 12.2, 0, 1, 3, 8.9, 10.9, '#276F6C', 4);
  arch(m, x, z + 12.4, 0, 1, 3, 5.7, 8.7, '#33483D', 8.0);
  // A tiled terracotta frieze circles the court. The cut-brick diamonds are actual relief.
  for (const side of [-1, 1]) {
    face(
      m,
      [
        v(x - 17, 9.6, z + side * 12.03),
        v(x - 17, 10.8, z + side * 12.03),
        v(x + 17, 10.8, z + side * 12.03),
        v(x + 17, 9.6, z + side * 12.03),
      ],
      '#267F77',
      true,
      3.9,
    );
    for (const dx of [-14, -11, -8, 8, 11, 14]) {
      const zz = z + side * 12.09;
      face(
        m,
        [v(x + dx - 0.8, 10.2, zz), v(x + dx, 10.75, zz), v(x + dx + 0.8, 10.2, zz), v(x + dx, 9.65, zz)],
        '#E2D09F',
        true,
        4.8,
      );
    }
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      arch(m, x + sign * (7 + 3.4 * j), z + 11.93, 0, 1, 3.9, 2.45, 4.8, '#7B593B', 4.5);
    for (const end of [-1, 1]) {
      const cx = x + sign * 16.7,
        cz = z + end * 9.9;
      turned(
        m,
        cx,
        cz,
        [
          [3, 2.5],
          [4.4, 2.5],
          [11.8, 2.1],
          [12.4, 2.45],
          [13.5, 2.45],
          [14, 2.15],
          [16.4, 0.8],
          [17, 0.12],
        ],
        10,
        [stone, '#D9AA78', bronze, '#F2D4A0', bronze, tile, gold],
      );
    }
    for (const cz of [-4, 1, 6]) arch(m, x + sign * 17.76, z + cz, sign, 0, 4, 2.9, 4.0, '#935F3E', 4);
  }
}
function archive(m: Model) {
  const { x, z } = m;
  stepBase(m, 37, 23);
  box(m, x, z, 32, 18, 3, 8, '#67938A', '#8FA69A');
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const left = x - 15.6 + j * 3.9,
        zz = z + side * 9.16;
      face(
        m,
        [v(left, 3.5, zz), v(left, 10.8, zz), v(left + 3.26, 10.8, zz), v(left + 3.26, 3.5, zz)],
        j % 3 === 0 ? '#234F50' : '#3C706D',
        true,
        2.8,
      );
    }
    // Limestone vertical fins interrupt the continuous glazing on both long sides.
    for (let i = 0; i < 10; i++)
      box(m, x - 15 + i * 3.33, z + side * 9.1, 0.65, 0.85, 3, 7.9, '#DBBC89', ivory);
    box(m, x, z + side * 9.3, 33, 0.75, 3.4, 0.75, bronze, gold);
  }
  const segments = 5,
    w = 7;
  for (let i = 0; i < segments; i++) {
    const x0 = x - 17.5 + i * w,
      x1 = x0 + w,
      peak = x0 + w * 0.36;
    const b = 8.8 + 1.8 * Math.sin((i + 1) * 0.7),
      tip = 12 + 6 * Math.sin((i + 1) * 0.49);
    const lowA = v(x0, b + 2, z - 10),
      lowB = v(x0, b, z + 10),
      highA = v(peak, tip + 3.6, z - 12),
      highB = v(peak, tip, z + 11.8);
    const endA = v(x1, b + 2.6, z - 10.5),
      endB = v(x1, b + 0.7, z + 10);
    face(m, [lowB, highB, highA, lowA], '#569D8F', true);
    face(m, [highB, endB, endA, highA], '#30817D', true);
    face(m, [lowB, endB, highB], '#D99E59', true, 1);
    face(m, [lowA, highA, endA], '#9F784A', true, 1);
    // Copper ridge flashing catches the key light above each folded shell.
    face(
      m,
      [
        v(peak - 0.22, tip + 0.03, z + 11.8),
        v(peak + 0.22, tip + 0.03, z + 11.8),
        v(peak + 0.22, tip + 3.64, z - 12),
        v(peak - 0.22, tip + 3.64, z - 12),
      ],
      gold,
      true,
      0.8,
    );
  }
}
function pyramid(m: Model) {
  const { x, z } = m;
  stepBase(m, 34, 30);
  box(m, x, z, 29, 25.5, 3, 3, stone, ivory);
  const base = rectangle(x, z, 30, 26),
    pinnacle = 32.5,
    n = 5;
  const palette = ['#72A7A4', '#619799', '#75A6A5', '#81AEA8', '#6FA19F', '#8AB6AD'];
  for (let k = 0; k < 4; k++) {
    const p = base[k],
      q = base[(k + 1) % 4];
    function pt(row: number, j: number): V3 {
      const u = j / n,
        vv = row / n;
      return v(
        x + (p[0] - x) * (1 - vv) + (q[0] - p[0]) * u,
        6 + (pinnacle - 6) * vv,
        z + (p[1] - z) * (1 - vv) + (q[1] - p[1]) * u,
      );
    }
    for (let r = 0; r < n; r++)
      for (let j = 0; j < n - r; j++) {
        const a = pt(r, j),
          b = pt(r, j + 1),
          c = pt(r + 1, j);
        const color = r >= n - 1 ? '#EBBB6C' : palette[(r * 3 + j + k) % palette.length];
        face(m, [b, a, c], color);
        if (j < n - r - 1)
          face(
            m,
            [b, c, pt(r + 1, j + 1)],
            r === n - 2 ? '#C79752' : palette[(r + j * 4 + k) % palette.length],
          );
        // Narrow copper glazing bars are raised above the panes and share their normals.
        const line = (from: V3, to: V3, other: V3) => {
          const edge = (p0: V3): V3 => [
            p0[0] + (other[0] - from[0]) * 0.035,
            p0[1] + (other[1] - from[1]) * 0.035,
            p0[2] + (other[2] - from[2]) * 0.035,
          ];
          face(m, [from, to, edge(to), edge(from)], '#CABD8B', true, 0.65);
        };
        line(a, b, c);
        line(b, c, a);
        line(c, a, b);
      }
  }
  // The glass pyramid rises from a stone foyer with a bronze entrance canopy.
  box(m, x, z + 13.6, 12.5, 2.7, 3.1, 3, '#426B63', '#B29A68');
  box(m, x, z + 14.15, 15, 3.8, 5.9, 0.58, bronze, '#E5C480');
  // Solid brass rings define the glass courses; the summit is the warmest facet.
  for (let r = 1; r < 5; r++) {
    const t = r / n,
      s = 1 - t,
      h = 6 + (pinnacle - 6) * t;
    frustum(
      m,
      rectangle(x, z, 30 * s + 0.28, 26 * s + 0.28),
      rectangle(x, z, 30 * s + 0.12, 26 * s + 0.12),
      h - 0.13,
      h + 0.13,
      '#BDAB77',
      '#E1BF79',
    );
  }
}
export function building(style: Style, id: string, x: number, z: number) {
  const m = model(x, z, id);
  ({ dome, courtyard, archive, pyramid })[style](m);
  return m;
}
export function gateway(x: number, z: number) {
  const m = model(x, z);
  slab(m, chamfer(x, z, 19, 9, 2), 0, 0.8, '#BEA77D', '#F4E3BB');
  for (const dx of [-6, 6]) {
    box(m, x + dx, z, 3.4, 3.4, 0.8, 1, stone, ivory);
    frustum(
      m,
      rectangle(x + dx, z, 2.65, 2.65),
      rectangle(x + dx, z, 2.15, 2.15),
      1.8,
      9.5,
      '#E2C18D',
      ivory,
    );
    box(m, x + dx, z, 3.4, 3.4, 9.5, 0.6, bronze, gold);
  }
  frustum(m, rectangle(x, z, 16.1, 3.7), rectangle(x, z, 18.2, 4), 10.1, 11.25, '#3E8075', '#69AA94');
  return m;
}
export function tree(x: number, z: number, height: number, columnar: boolean) {
  const m = model(x, z),
    r = height * (columnar ? 0.19 : 0.31);
  turned(
    m,
    x,
    z,
    [
      [0, 0.5],
      [height * 0.51, 0.35],
    ],
    5,
    ['#8B714E'],
  );
  const profile: [number, number][] = columnar
    ? [
        [height * 0.23, 0.45 * r],
        [height * 0.38, r],
        [height * 0.7, r * 0.76],
        [height, 0.14],
      ]
    : [
        [height * 0.3, r * 0.52],
        [height * 0.48, r * 0.92],
        [height * 0.7, r],
        [height * 0.89, r * 0.73],
        [height, r * 0.25],
      ];
  turned(m, x, z, profile, columnar ? 7 : 8, ['#4D775A', '#558363', '#699274', '#849D70'], x / 31);
  return m;
}
