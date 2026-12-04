import { LocalizedText as Text, useLocale } from '../../i18n';
import React, { useMemo } from 'react';
import { View, Pressable } from 'react-native';
import Svg, { Defs, G, LinearGradient, Line, Path, Rect, Stop } from 'react-native-svg';
import type { Dataset, HistoryEntry, Result } from '../../domain/types';
import { camera, chamfer, meshPaths, pathFrom, ring } from './mesh';
import type { Camera, Model, UV, XZ } from './mesh';
import { construct, entry, layout, waypoints } from './site';
import type { Lot } from './site';

const sceneColors = { future: '#11645B', past: '#466457', miss: '#AA462D' };
type SceneProps = {
  data: Dataset;
  result: Result;
  history: HistoryEntry[];
  angle: number;
  width: number;
  height: number;
  open: (id: string) => void;
};
const topPath = (c: Camera, pts: XZ[], y: number, dx = 0, dz = 0) =>
  pathFrom(pts.map((p) => c.project([p[0] + dx, y, p[1] + dz])));
function facets(m: Model, c: Camera, muted = false, sort = true) {
  return meshPaths(m, c, muted, sort).map((p, i) => (
    <Path key={i} d={p.d} fill={p.color} stroke={p.color} strokeWidth={0.26} strokeLinejoin="round" />
  ));
}
type Marker = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  anchor: UV;
  state: 'start' | 'plan' | 'past' | 'miss' | 'off' | 'idle';
};
function arrange(
  lots: Lot[],
  c: Camera,
  width: number,
  height: number,
  result: Result,
  history: HistoryEntry[],
  ticketId: string,
  t: (value: string) => string,
): Marker[] {
  const names = width >= 640 && lots.length <= 5,
    labelFont = width >= 1200 ? 18 : width >= 820 ? 14 : 12,
    h = names ? labelFont + 15 : 25;
  const sites = [{ id: 'S', name: 'Старт', x: entry[0], z: entry[1], roof: 10, available: true }, ...lots];
  const labels: Marker[] = [];
  const ordered = sites
    .map((l) => ({ ...l, anchor: c.project([l.x, l.roof + 1, l.z]) }))
    .sort((a, b) => a.anchor.y - b.anchor.y);
  for (const l of ordered) {
    const miss = !!result.ticketIssue && l.id === ticketId;
    const done = history.some((s) => s.id === l.id),
      planned = result.stops.some((s) => s.id === l.id);
    const state = miss
      ? 'miss'
      : done
        ? 'past'
        : l.id === 'S'
          ? 'start'
          : !l.available
            ? 'off'
            : planned
              ? 'plan'
              : 'idle';
    const mark = state === 'miss' || state === 'past' || state === 'off' ? 13 : 0;
    const w = names ? Math.min(263, Math.max(66, t(l.name).length * labelFont * 0.59 + 38 + mark)) : 28 + mark;
    let best = { x: 0, y: 0 },
      cost = Infinity;
    for (const [dx, dy] of [
      [0, -h - 8],
      [-w * 0.2, -h - 22],
      [w * 0.28, -h - 20],
      [-w * 0.65, -h],
      [w * 0.64, -h],
      [0, 7],
      [0, -h - 38],
      [0, h + 10],
    ]) {
      const x = Math.max(4, Math.min(width - w - 4, l.anchor.x - w / 2 + dx));
      const y = Math.max(4, Math.min(height - h - 4, l.anchor.y + dy));
      let penalty = Math.hypot(x + w / 2 - l.anchor.x, y + h - l.anchor.y);
      for (const old of labels) {
        const intersectX = Math.min(x + w + 4, old.x + old.width + 4) - Math.max(x - 4, old.x - 4);
        const intersectY = Math.min(y + h + 3, old.y + old.height + 3) - Math.max(y - 3, old.y - 3);
        if (intersectX > 0 && intersectY > 0) penalty += 1000 + intersectX * intersectY;
      }
      if (penalty < cost) {
        best = { x, y };
        cost = penalty;
      }
    }
    labels.push({
      ...best,
      width: w,
      height: h,
      id: l.id,
      name: names ? l.name : '',
      anchor: l.anchor,
      state,
    });
  }
  return labels;
}
function segment(dots: UV[], fraction: number): { center: UV; angle: number } {
  const lengths = dots.slice(1).map((pt, i) => Math.hypot(pt.x - dots[i].x, pt.y - dots[i].y));
  let left = lengths.reduce((sum, l) => sum + l, 0) * fraction;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i],
      a = dots[i],
      b = dots[i + 1];
    if (left <= len && len > 0) {
      const k = left / len;
      return {
        center: { x: a.x + k * (b.x - a.x), y: a.y + k * (b.y - a.y) },
        angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
    left -= len;
  }
  return { center: dots[dots.length - 1], angle: 0 };
}
function routeLine(cam: Camera, from: XZ, to: XZ, kind: keyof typeof sceneColors, key: string) {
  const dots = waypoints(from, to).map(([x, z]) => cam.project([x, 1.05, z]));
  const d = pathFrom(dots, false),
    color = sceneColors[kind],
    sw = Math.max(2.8, Math.min(5.5, cam.scale * 1.4));
  const { center, angle } = segment(dots, 0.53);
  const arrow = (x: number, y: number) => ({
    x: center.x + x * Math.cos(angle) - y * Math.sin(angle),
    y: center.y + x * Math.sin(angle) + y * Math.cos(angle),
  });
  const tip = pathFrom([
    arrow(sw * 1.8, 0),
    arrow(-sw * 1.1, -sw),
    arrow(-sw * 0.65, 0),
    arrow(-sw * 1.1, sw),
  ]);
  return (
    <G key={key}>
      <Path
        d={d}
        fill="none"
        stroke="#FDF5DC"
        strokeWidth={sw + 2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={kind === 'future' ? undefined : kind === 'past' ? '5 4' : '2 4'}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Path d={tip} fill={kind === 'future' ? '#165149' : color} stroke="#FFF2D6" strokeWidth={1} />
    </G>
  );
}
export function Scene({ data, result, history, angle, width, height, open }: SceneProps) {
  const lots = useMemo(() => layout(data.venues), [data.venues]);
  const scene = useMemo(() => construct(lots), [lots]);
  const c = useMemo(() => camera(angle, width, height), [angle, width, height]);
  const bg = 'quarter' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const meshes = useMemo(() => {
    const ordered = [...scene.objects].sort((a, b) => c.depth([a.x, 0, a.z]) - c.depth([b.x, 0, b.z]));
    return {
      base: facets(scene.base, c, false, false),
      surface: facets(scene.ground, c, false, false),
      objects: ordered.map((m, i) => (
        <G key={m.id ?? 'site' + i} onPress={m.id ? () => open(m.id!) : undefined}>
          {facets(m, c, !!m.id && !lots.find((l) => l.id === m.id)?.available)}
        </G>
      )),
    };
  }, [c, scene, lots, open]);
  const addresses = new Map<string, XZ>([['S', entry], ...lots.map((l) => [l.id, l.door] as [string, XZ])]);
  const ids = ['S', ...history.map((s) => s.id), ...result.stops.map((s) => s.id)];
  const travel = ids
    .slice(1)
    .map((id, i) =>
      routeLine(
        c,
        addresses.get(ids[i])!,
        addresses.get(id)!,
        i < history.length ? 'past' : 'future',
        String(i),
      ),
    );
  const current = history.length ? history[history.length - 1].id : 'S';
  if (result.ticketIssue && current !== data.ticket.venueId)
    travel.push(routeLine(c, addresses.get(current)!, addresses.get(data.ticket.venueId)!, 'miss', 'ticket'));
  const { t } = useLocale();
  const marks = arrange(lots, c, width, height, result, history, data.ticket.venueId, t);
  const now = addresses.get(current)!;
  const footprint = chamfer(0, 0, 204, 125, 12);
  return (
    <View style={{ width: '100%', height }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} accessible={false}>
        <Defs>
          <LinearGradient id={bg} x1="0" y1="0" x2="25%" y2="100%">
            <Stop offset="0" stopColor="#FBF4E8" />
            <Stop offset="1" stopColor="#E6D9C2" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill={`url(#${bg})`} />
        {[5, 3, 1].map((v, i) => (
          <Path
            key={v}
            d={topPath(c, footprint, -10.5 - i * 0.2, 3 + v, 2 + v)}
            fill="#87775B"
            opacity={0.065 + i * 0.035}
          />
        ))}
        {meshes.base}
        {meshes.surface}
        {lots.map((l) => (
          <G key={l.id}>
            <Path d={topPath(c, ring(l.x, l.z, 22, 14.1, 28), 0.85, 3.8, 2)} fill="#536749" opacity=".15" />
            <Path d={topPath(c, ring(l.x, l.z, 19.4, 12, 24), 0.86, 2.8, 1.4)} fill="#536749" opacity=".20" />
          </G>
        ))}
        {scene.shadows.map((outline, i) => (
          <Path key={i} d={topPath(c, outline, 0.89)} fill="#49543B" opacity=".23" />
        ))}
        {travel}
        <Path
          d={topPath(c, ring(now[0], now[1], 3.1, 3.1, 20), 1.16)}
          fill="#F5D093"
          stroke="#205B4D"
          strokeWidth={1.4}
        />
        {meshes.objects}
        {marks.map((m) => (
          <Line
            key={m.id}
            x1={m.anchor.x}
            y1={m.anchor.y}
            x2={m.x + m.width / 2}
            y2={m.y + m.height / 2}
            stroke={m.state === 'miss' ? '#95452F' : '#6B755C'}
            strokeWidth="1.05"
          />
        ))}
      </Svg>
      {marks.map((m) => {
        const paint =
          m.state === 'miss'
            ? '#87391F'
            : m.state === 'off'
              ? '#595D55'
              : m.state === 'plan' || m.state === 'past'
                ? '#0B5D56'
                : '#4A5748';
        const suffix = m.state === 'miss' ? '!' : m.state === 'past' ? '✓' : m.state === 'off' ? '×' : '';
        const description =
          m.state === 'miss'
            ? 'сеанс недостижим'
            : m.state === 'past'
              ? 'визит завершён'
              : m.state === 'plan'
                ? 'в маршруте'
                : m.state === 'off'
                  ? 'недоступна'
                  : '';
        return (
          <Pressable
            key={m.id}
            disabled={m.id === 'S'}
            accessibilityRole={m.id === 'S' ? 'text' : 'button'}
            accessibilityLabel={t(`${m.id === 'S' ? 'Старт' : 'Открыть площадку ' + m.id + ' ' + data.venues.find((v) => v.id === m.id)?.name}. ${description}`)}
            hitSlop={m.name ? 4 : 7}
            onPress={() => open(m.id)}
            style={({ pressed }) => ({
              position: 'absolute',
              left: m.x,
              top: m.y,
              height: m.height,
              width: m.width,
              borderRadius: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              paddingHorizontal: 2,
              borderWidth: 1,
              borderColor: paint,
              backgroundColor: pressed ? '#E3CF9E' : m.state === 'miss' ? '#FBE1C8' : '#FFF9E9',
            })}
          >
            <Text
              style={{
                fontWeight: '800',
                fontSize: width >= 1200 ? 19 : 15,
                lineHeight: width >= 1200 ? 24 : 19,
                color: paint,
              }}
            >
              {m.id}
              {suffix}
            </Text>
            {!!m.name && (
              <Text
                numberOfLines={1}
                style={{
                  flexShrink: 1,
                  fontSize: width >= 1200 ? 18 : width >= 820 ? 14 : 12,
                  fontWeight: '600',
                  color: '#303D32',
                }}
              >
                {m.name}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
