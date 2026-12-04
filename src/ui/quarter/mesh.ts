// World coordinates are metres on the model: X east, Y up, Z south.
// Convex faces carry a material and a surface normal. All cameras draw this same geometry.
export type V3 = readonly [number, number, number];
export type XZ = readonly [number, number];
export type Face = { points: V3[]; center: V3; normal: V3; color: string; twoSided: boolean; bias: number };
export type Model = { id?: string; x: number; z: number; faces: Face[] };
export type UV = { x: number; y: number };
const TAU = 2 * Math.PI;
export const ring = (x: number, z: number, rx: number, rz: number, n: number, angle = 0): XZ[] =>
  Array.from({ length: n }, (_, i) => [
    x + rx * Math.cos((TAU * i) / n + angle),
    z + rz * Math.sin((TAU * i) / n + angle),
  ]);
export const rectangle = (x: number, z: number, w: number, d: number): XZ[] => [
  [x - w / 2, z - d / 2],
  [x + w / 2, z - d / 2],
  [x + w / 2, z + d / 2],
  [x - w / 2, z + d / 2],
];
export function chamfer(x: number, z: number, w: number, d: number, cut: number): XZ[] {
  const l = x - w / 2,
    r = x + w / 2,
    b = z - d / 2,
    f = z + d / 2;
  return [
    [l + cut, b],
    [r - cut, b],
    [r, b + cut],
    [r, f - cut],
    [r - cut, f],
    [l + cut, f],
    [l, f - cut],
    [l, b + cut],
  ];
}
const vertex = (point: XZ, y: number): V3 => [point[0], y, point[1]];
export function face(m: Model, points: V3[], color: string, twoSided = false, bias = 0) {
  const [a, b, c] = points;
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
  const magnitude = Math.hypot(...n);
  if (magnitude < 0.0001) return;
  const sum = points.reduce((v, p) => [v[0] + p[0], v[1] + p[1], v[2] + p[2]], [0, 0, 0]);
  m.faces.push({
    points,
    normal: [n[0] / magnitude, n[1] / magnitude, n[2] / magnitude],
    center: [sum[0] / points.length, sum[1] / points.length, sum[2] / points.length],
    color,
    twoSided,
    bias,
  });
}
export function slab(m: Model, outline: XZ[], bottom: number, top: number, wall: string, cap = wall) {
  const lo = outline.map((p) => vertex(p, bottom)),
    hi = outline.map((p) => vertex(p, top));
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    face(m, [lo[j], lo[i], hi[i], hi[j]], wall);
  }
  face(m, [...hi].reverse(), cap);
}
export function box(
  m: Model,
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  height: number,
  side: string,
  top = side,
) {
  slab(m, rectangle(x, z, w, d), y, y + height, side, top);
}
type Level = readonly [height: number, radius: number];
export function turned(
  m: Model,
  x: number,
  z: number,
  profile: Level[],
  sides: number,
  colors: string[],
  angle = 0,
) {
  const rings = profile.map(([y, r]) => ring(x, z, r, r, sides, angle).map((p) => vertex(p, y)));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides,
        l = rings[j - 1],
        h = rings[j];
      face(m, [l[k], l[i], h[i], h[k]], colors[Math.min(j - 1, colors.length - 1)]);
    }
  face(m, [...rings[rings.length - 1]].reverse(), colors[colors.length - 1]);
}
// A continuous shell, including a decorative band or cornice, between two footprints.
export function frustum(
  m: Model,
  low: XZ[],
  high: XZ[],
  base: number,
  top: number,
  side: string,
  cap = side,
) {
  const l = low.map((p) => vertex(p, base)),
    h = high.map((p) => vertex(p, top));
  for (let i = 0; i < l.length; i++) {
    const j = (i + 1) % l.length;
    face(m, [l[j], l[i], h[i], h[j]], side);
  }
  face(m, [...h].reverse(), cap);
}
export function model(x = 0, z = 0, id?: string): Model {
  return { id, x, z, faces: [] };
}
export function tint(hex: string, brightness: number, muted = false) {
  const v = parseInt(hex.slice(1), 16),
    r = v >> 16,
    g = (v >> 8) & 255,
    b = v & 255;
  const gray = (r * 0.25 + g * 0.55 + b * 0.2) * 0.78 + 31;
  return (
    '#' +
    [r, g, b]
      .map((c) =>
        Math.max(0, Math.min(255, Math.round((muted ? c * 0.33 + gray * 0.67 : c) * brightness)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
export type Camera = ReturnType<typeof camera>;
export function camera(angle: number, width: number, height: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    el = 0.6,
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
  // Fit the model for every angle. Include the actual podium and roof envelope.
  const env: V3[] = [];
  for (const x of [-105, 105]) for (const z of [-65, 65]) for (const y of [-10, 1]) env.push([x, y, z]);
  for (const x of [-62, 62]) for (const z of [-30, 30]) env.push([x, 39, z]);
  const projected = env.map(screen);
  const left = Math.min(...projected.map((p) => p.x)),
    right = Math.max(...projected.map((p) => p.x));
  const top = Math.min(...projected.map((p) => p.y)),
    bottom = Math.max(...projected.map((p) => p.y));
  const padX = width < 500 ? 8 : 18,
    padTop = 25,
    padBottom = height < 260 ? 10 : 19;
  const scale = Math.min((width - padX * 2) / (right - left), (height - padTop - padBottom) / (bottom - top));
  const cx = (width - scale * (right + left)) / 2;
  const cy = (height + padTop - padBottom - scale * (bottom + top)) / 2;
  const project = (p: V3): UV => {
    const q = screen(p);
    return { x: q.x * scale + cx, y: q.y * scale + cy };
  };
  return { project, depth, view, scale };
}
export function meshPaths(m: Model, cam: Camera, muted = false, sort = true): { d: string; color: string }[] {
  const visible = m.faces.filter(
    (f) =>
      f.twoSided ||
      f.normal[0] * (cam.view[0] - f.center[0] / 780) +
        f.normal[1] * (cam.view[1] - f.center[1] / 780) +
        f.normal[2] * (cam.view[2] - f.center[2] / 780) >
        0,
  );
  if (sort) visible.sort((a, b) => cam.depth(a.center) + a.bias - cam.depth(b.center) - b.bias);
  const batches: { d: string; color: string }[] = [];
  for (const f of visible) {
    const [nx, ny, nz] = f.normal;
    const light = nx * -0.52 + ny * 0.8 + nz * 0.29;
    const color = tint(f.color, 0.77 + Math.max(-0.38, light) * 0.26, muted);
    const d = pathFrom(f.points.map(cam.project));
    const last = batches[batches.length - 1];
    if (last?.color === color) last.d += d;
    else batches.push({ d, color });
  }
  return batches;
}
export function pathFrom(points: UV[], close = true) {
  return (
    points.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('') +
    (close ? 'Z' : '')
  );
}
// Project the model's silhouette along a fixed world-space light direction.
// The shadow remains attached to the architecture when the camera rotates.
export function shadowOutline(m: Model): XZ[] {
  const points: XZ[] = m.faces.flatMap((f) =>
    f.points.map(([x, y, z]) => [x + y * 0.47, z - y * 0.24] as XZ),
  );
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (a: XZ, b: XZ, p: XZ) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  function chain(list: XZ[]) {
    const result: XZ[] = [];
    for (const p of list) {
      while (result.length >= 2 && cross(result[result.length - 2], result[result.length - 1], p) <= 0)
        result.pop();
      result.push(p);
    }
    return result.slice(0, -1);
  }
  return [...chain(points), ...chain([...points].reverse())];
}
