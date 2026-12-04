import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Linking,
  PanResponder,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import Svg, { Path, Text as SvgText, Polyline } from 'react-native-svg';
import basemap from './basemap.json';
import region from './region.json';
import { useReducedMotion } from '../ui/motion';
import { cityCopy } from './copy';
import { leg, places, project, type Names, type Language } from './model';

type Camera = { x: number; y: number; width: number };
export type MapPlace = {
  id: string;
  name: Names;
  lat: number;
  lon: number;
  category: string;
};
type Points = Record<string, [number, number]>;
function geographicLine(from: string, to: string, points: Points) {
  return leg(from, to)?.geometry ?? [points[from], points[to]];
}
function unproject(x: number, y: number) {
  const lon = ((x / 256 + 11441) / 16384) * 360 - 180;
  const lat =
    (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y / 256 + 5474)) / 16384))) *
      180) /
    Math.PI;
  return { lat, lng: lon };
}
const labels = [
  [390, 305, 15, 'Сарайшык', 'Сарайшық', 'Saraishyq'],
  [408, 463, 13, 'Достык', 'Достық', 'Dostyk'],
  [591, 390, -90, 'Мангилик Ел', 'Мәңгілік Ел', 'Mangilik El'],
  [390, 368, 14, 'Кунаева', 'Қонаев', 'Qonaev'],
  [291, 376, -84, 'Кабанбай Батыра', 'Қабанбай Батыр', 'Kabanbay Batyr'],
  [893, 487, 23, 'Байтурсынова', 'Байтұрсынұлы', 'Baitursynuly'],
  [898, 635, -76, 'Тауелсиздик', 'Тәуелсіздік', 'Tauelsizdik'],
  [430, 525, 14, 'Сыганак', 'Сығанақ', 'Syganak'],
  [140, 635, -77, 'Туран', 'Тұран', 'Turan'],
  [853, 304, -31, 'Момышулы', 'Момышұлы', 'Momyshuly'],
] as const;
const Geography = memo(function Geography({
  language,
}: {
  language: Language;
}) {
  return (
    <>
      <Path d={region.green} fill="#D1DBBD" fillRule="evenodd" />
      <Path d={region.water} fill="#A4CDCC" />
      <Path d={region.streets} fill="none" stroke="#F7F4E9" strokeWidth={2} />
      <Path d={region.roads} fill="none" stroke="#CFBFA3" strokeWidth={5} />
      <Path d={region.roads} fill="none" stroke="#FEF6DD" strokeWidth={3} />
      <Path d={basemap.green} fill="#CFDAB7" fillRule="evenodd" />
      <Path d={basemap.water} fill="#A4CDCC" />
      <Path d={basemap.paths} fill="none" stroke="#D4CBB5" strokeWidth={0.75} />
      <Path
        d={basemap.streets}
        fill="none"
        stroke="#F9F6E7"
        strokeWidth={1.5}
      />
      <Path
        d={basemap.buildings}
        fill="#D9D2BB"
        stroke="#C8C0A9"
        strokeWidth={0.35}
        fillRule="evenodd"
      />
      <Path d={basemap.roads} fill="none" stroke="#CBBE9F" strokeWidth={3.4} />
      <Path d={basemap.roads} fill="none" stroke="#FFF7DA" strokeWidth={2.4} />
      <Path
        d={basemap.arteries}
        fill="none"
        stroke="#CCB794"
        strokeWidth={4.5}
      />
      <Path
        d={basemap.arteries}
        fill="none"
        stroke="#F6E4B5"
        strokeWidth={3.3}
      />
      {labels.map(([x, y, angle, ru, kk, en]) => (
        <SvgText
          key={ru}
          x={x}
          y={y}
          rotation={angle}
          originX={x}
          originY={y}
          textAnchor="middle"
          fill="#635F4E"
          fontSize={9.5}
        >
          {{ ru, kk, en }[language]}
        </SvgText>
      ))}
    </>
  );
});
function button(label: string, content: string, action: () => void) {
  return (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={action}
      style={({ pressed }) => ({
        minWidth: 43,
        minHeight: 42,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
        backgroundColor: pressed ? '#D8E6DB' : '#FFFBF0',
      })}
    >
      <Text
        style={{
          fontWeight: '700',
          fontSize: content.length > 1 ? 13 : 23,
          color: '#174B46',
        }}
      >
        {content}
      </Text>
    </Pressable>
  );
}
function fit(
  points: Points,
  ids: readonly string[],
  aspect: number,
  includePaths = false,
): Camera {
  const coords: number[][] = ids.map((id) => points[id]);
  if (includePaths)
    ids
      .slice(1)
      .forEach((id, i) => coords.push(...geographicLine(ids[i], id, points)));
  const l = Math.min(...coords.map((p) => p[0])),
    r = Math.max(...coords.map((p) => p[0]));
  const t = Math.min(...coords.map((p) => p[1])),
    b = Math.max(...coords.map((p) => p[1]));
  return {
    x: (l + r) / 2,
    y: (t + b) / 2,
    width: Math.min(
      13000,
      Math.max(230, (r - l) * 1.2 + 62, ((b - t) * 1.48 + 83) * aspect),
    ),
  };
}
function MarkerGlyph({
  chosen,
  reduced,
  children,
}: {
  chosen: boolean;
  reduced: boolean;
  children: React.ReactNode;
}) {
  const scale = useRef(new Animated.Value(chosen ? 1.25 : 1)).current;
  useEffect(() => {
    const target = chosen ? 1.25 : 1;
    if (reduced) {
      scale.setValue(target);
      return;
    }
    const anim = Animated.timing(scale, {
      toValue: target,
      duration: 175,
      useNativeDriver: Platform.OS !== 'web',
    });
    anim.start();
    return () => anim.stop();
  }, [chosen, reduced, scale]);
  return (
    <Animated.View pointerEvents="none" style={{ transform: [{ scale }] }}>
      {children}
    </Animated.View>
  );
}
export function CityMap({
  language,
  selected,
  stopIds,
  visibleIds,
  visitedIds,
  onSelect,
  focus,
  mapPlaces = places,
  onMapPoint,
  pickLabel,
}: {
  mapPlaces?: readonly MapPlace[];
  onMapPoint?: (point: { lat: number; lng: number }) => void;
  pickLabel?: string;
  language: Language;
  selected: string;
  stopIds: string[];
  visibleIds: string[];
  visitedIds: string[];
  onSelect: (id: string) => void;
  focus: { id: string; n: number } | null;
}) {
  const C = cityCopy(language),
    [size, setSize] = useState({ w: 800, h: 495 }),
    aspect = size.w / size.h;
  const reduced = useReducedMotion();
  const points: Points = useMemo(
    () =>
      Object.fromEntries(mapPlaces.map((v) => [v.id, project(v.lat, v.lon)])),
    [mapPlaces],
  );
  const venueByID = useMemo(
    () => new Map(mapPlaces.map((v) => [v.id, v])),
    [mapPlaces],
  );
  const signature = stopIds.join('/');
  const previousRoute = useRef(signature);
  const [draw, setDraw] = useState(1);
  useEffect(() => {
    if (previousRoute.current === signature || reduced) {
      previousRoute.current = signature;
      setDraw(1);
      return;
    }
    previousRoute.current = signature;
    const started = performance.now();
    setDraw(0);
    const tick = setInterval(() => {
      const progress = Math.min(1, (performance.now() - started) / 260);
      setDraw(progress);
      if (progress >= 1) clearInterval(tick);
    }, 32);
    return () => clearInterval(tick);
  }, [signature, reduced]);
  const allIds = useMemo(() => mapPlaces.map((v) => v.id), [mapPlaces]);
  const initialExtent =
    mapPlaces === places || stopIds.length < 2 ? allIds : stopIds;
  const [camera, setCamera] = useState<Camera>(() =>
    fit(
      points,
      initialExtent,
      aspect,
      mapPlaces !== places && stopIds.length > 1,
    ),
  );
  const fittedSequence = useRef(signature);
  useEffect(() => {
    if (fittedSequence.current === signature) return;
    fittedSequence.current = signature;
    setCamera(fit(points, stopIds, aspect, true));
  }, [signature, stopIds, aspect, points]);
  const surface = useRef<React.ComponentRef<typeof View>>(null);
  const prev = useRef(camera);
  const latest = useRef(camera);
  latest.current = camera;
  const extentRef = useRef(initialExtent);
  extentRef.current = initialExtent;
  useEffect(
    () => setCamera(fit(points, extentRef.current, aspect)),
    [aspect, points],
  );
  useEffect(() => {
    if (!focus || !points[focus.id]) return;
    const [x, y] = points[focus.id];
    if (reduced) {
      setCamera((v) => ({ ...v, x, y }));
      return;
    }
    const start = latest.current,
      clock = performance.now();
    let animation = 0;
    const move = (now: number) => {
      const f = Math.min(1, (now - clock) / 215),
        mix = 1 - (1 - f) ** 3;
      setCamera({
        ...start,
        x: start.x + (x - start.x) * mix,
        y: start.y + (y - start.y) * mix,
      });
      if (f < 1) animation = requestAnimationFrame(move);
    };
    animation = requestAnimationFrame(move);
    return () => cancelAnimationFrame(animation);
  }, [focus, points, reduced]);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) + Math.abs(g.dy) > 6,
        onPanResponderGrant: () => {
          prev.current = latest.current;
        },
        onPanResponderMove: (_, g) => {
          const orig = prev.current,
            unit = orig.width / size.w;
          setCamera({
            ...orig,
            x: Math.max(-7200, Math.min(7200, orig.x - g.dx * unit)),
            y: Math.max(-7200, Math.min(7200, orig.y - g.dy * unit)),
          });
        },
      }),
    [size.w],
  );
  useEffect(() => {
    if (Platform.OS !== 'web' || !surface.current) return;
    const el = surface.current as unknown as HTMLElement;
    let drag: { id: number; x: number; y: number; cam: Camera } | null = null;
    function down(e: PointerEvent) {
      if (e.button === 0)
        drag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          cam: latest.current,
        };
    }
    function move(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!el.hasPointerCapture(drag.id)) el.setPointerCapture(drag.id);
      const factor = drag.cam.width / size.w;
      setCamera({
        ...drag.cam,
        x: Math.max(-7200, Math.min(7200, drag.cam.x - dx * factor)),
        y: Math.max(-7200, Math.min(7200, drag.cam.y - dy * factor)),
      });
    }
    function up() {
      drag = null;
    }
    function key(e: KeyboardEvent) {
      if (e.target !== el) return;
      const direction: Record<string, number[]> = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      const delta = direction[e.key];
      if (!delta) return;
      e.preventDefault();
      setCamera((v) => ({
        ...v,
        x: Math.max(-7200, Math.min(7200, v.x + delta[0] * v.width * 0.12)),
        y: Math.max(-7200, Math.min(7200, v.y + delta[1] * v.width * 0.12)),
      }));
    }
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', key);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
    };
  }, [size.w]);
  const unit = camera.width / size.w,
    h = camera.width / aspect,
    left = camera.x - camera.width / 2,
    top = camera.y - h / 2;
  const zoom = (factor: number) =>
    setCamera((v) => ({
      ...v,
      width: Math.max(125, Math.min(13000, v.width * factor)),
    }));
  const markerIds = allIds.filter(
    (id) => visibleIds.includes(id) || stopIds.includes(id) || id === selected,
  );
  // Displace crowded 44-point hit targets while keeping a leader to their geographic anchor.
  const pins: Record<string, [number, number]> = {};
  for (const id of markerIds) {
    const point = points[id],
      x = (point[0] - left) / unit,
      y = (point[1] - top) / unit;
    if (x < 0 || x > size.w || y < 0 || y > size.h) continue;
    const occupied = Object.values(pins);
    const offsets = [
      [0, 0],
      [-24, 0],
      [24, 0],
      [0, -30],
      [0, 30],
      [-30, -24],
      [30, 24],
      [-30, 24],
      [30, -24],
      [-46, 0],
      [46, 0],
      [0, -47],
      [0, 47],
      [-48, 36],
      [48, -36],
    ];
    let chosen: [number, number] = [x, y];
    for (const [dx, dy] of offsets) {
      const nx = x + dx,
        ny = y + dy;
      if (nx < 21 || ny < 21 || nx > size.w - 21 || ny > size.h - 21) continue;
      if (nx > size.w - 68 && (ny < 153 || ny > size.h - 50)) continue;
      if (
        occupied.every(
          ([ox, oy]) => Math.abs(nx - ox) >= 44 || Math.abs(ny - oy) >= 44,
        )
      ) {
        chosen = [nx, ny];
        break;
      }
    }
    pins[id] = chosen;
  }
  const marker = (id: string) => {
    if (!pins[id]) return null;
    const [x, y] = pins[id];
    const v = venueByID.get(id)!,
      n = stopIds.indexOf(id),
      chosen = id === selected,
      highlight = n >= 0 || chosen;
    const sign = visitedIds.includes(id)
      ? '✓'
      : n === 0
        ? 'S'
        : n > 0
          ? String(n + 1)
          : v.category === 'music'
            ? '♫'
            : v.category === 'museum'
              ? '▥'
              : '◇';
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityLabel={C.map + ' · ' + v.name[language]}
        accessibilityState={{ selected: chosen }}
        onPress={() => onSelect(id)}
        style={{
          position: 'absolute',
          left: x - 21,
          top: y - 21,
          width: 42,
          height: 42,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: chosen ? 3 : highlight ? 2 : 1,
        }}
      >
        <MarkerGlyph chosen={chosen} reduced={reduced}>
          <View
            style={{
              height: 28,
              width: 28,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor:
                n === 0
                  ? '#103F3A'
                  : chosen
                    ? '#A46437'
                    : n >= 0
                      ? '#14695D'
                      : '#FFFCF0',
              borderColor: highlight ? '#FFFCED' : '#646E5B',
              borderWidth: highlight ? 2.5 : 1.6,
              shadowColor: '#473E24',
              shadowOpacity: 0.22,
              shadowRadius: 3,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            }}
          >
            <Text
              style={{
                color: highlight ? 'white' : '#3C5C52',
                fontSize: 15,
                fontWeight: '800',
              }}
            >
              {sign}
            </Text>
          </View>
        </MarkerGlyph>
      </Pressable>
    );
  };
  const gain = 500 / (5.997 * unit);
  return (
    <View>
      <View
        testID="city-map"
        accessibilityLabel={C.map}
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          if (w > 0 && h > 0)
            setSize((v) => (v.w === w && v.h === h ? v : { w, h }));
        }}
        style={{
          height: size.w < 550 ? 320 : size.w < 750 ? 405 : 495,
          overflow: 'hidden',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: '#E9E6D5',
        }}
      >
        <View
          ref={surface}
          tabIndex={0}
          style={{
            flex: 1,
            ...(Platform.OS === 'web' ? { touchAction: 'none' as const } : {}),
          }}
          {...(Platform.OS === 'web' ? {} : pan.panHandlers)}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox={[left, top, camera.width, h].join(' ')}
          >
            <Geography language={language} />
            {stopIds.slice(1).map((id, i) => {
              const streetPath = leg(stopIds[i], id);
              const g = geographicLine(stopIds[i], id, points);
              const part = Math.max(
                0,
                Math.min(1, draw * (stopIds.length - 1) - i),
              );
              if (!part) return null;
              const offset = part * (g.length - 1);
              const j = Math.floor(offset);
              const line = g.slice(0, j + 1);
              if (j < g.length - 1) {
                const a = g[j],
                  b = g[j + 1],
                  t = offset - j;
                line.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
              }
              const coords = line.map((p) => p.join(',')).join(' ');
              return (
                <React.Fragment key={id}>
                  <Polyline
                    points={coords}
                    fill="none"
                    stroke="#FFFAE9"
                    strokeWidth={6.7 * unit}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Polyline
                    points={coords}
                    fill="none"
                    stroke={visitedIds.includes(id) ? '#738775' : '#14675D'}
                    strokeDasharray={
                      streetPath ? undefined : [6 * unit, 5 * unit]
                    }
                    strokeWidth={3.5 * unit}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {[0, g.length - 1].map((j, k) => (
                    <Polyline
                      key={j}
                      points={[g[j], points[k ? id : stopIds[i]]]
                        .map((p) => p.join(','))
                        .join(' ')}
                      fill="none"
                      stroke="#4B766E"
                      strokeDasharray={[2 * unit, 3 * unit]}
                      strokeWidth={1.6 * unit}
                    />
                  ))}
                </React.Fragment>
              );
            })}
            {Object.entries(pins).map(([id, [x, y]]) => {
              const p = points[id],
                end = [left + x * unit, top + y * unit];
              if (Math.hypot(end[0] - p[0], end[1] - p[1]) < unit) return null;
              return (
                <Polyline
                  key={id}
                  points={[p, end].map((pt) => pt.join(',')).join(' ')}
                  fill="none"
                  stroke="#788676"
                  strokeWidth={1.25 * unit}
                />
              );
            })}
          </Svg>
          {markerIds
            .filter(
              (id) => id === selected || (size.w > 620 && stopIds.includes(id)),
            )
            .map((id) => {
              if (!pins[id]) return null;
              const [x, y] = pins[id];
              const label = venueByID.get(id)!.name[language];
              if (x < 30 || x > size.w - 30 || y < 50 || y > size.h - 47)
                return null;
              return (
                <View
                  key={id}
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    top: y + (id === selected ? 19 : 16),
                    left: Math.max(4, Math.min(size.w - 144, x - 70)),
                    width: 140,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      borderRadius: 4,
                      overflow: 'hidden',
                      paddingHorizontal: 4,
                      backgroundColor: '#FBF8E9',
                      fontSize: 11,
                      fontWeight: '700',
                      color: '#33584D',
                    }}
                  >
                    {label}
                  </Text>
                </View>
              );
            })}
          {markerIds.map(marker)}
        </View>
        {onMapPoint && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={pickLabel}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 4,
              backgroundColor: 'rgba(8,99,87,0.06)',
            }}
            onPress={(e) => {
              let x = e.nativeEvent.locationX,
                y = e.nativeEvent.locationY;
              if (Platform.OS === 'web' && surface.current) {
                const rect = (
                  surface.current as unknown as HTMLElement
                ).getBoundingClientRect();
                const event = e.nativeEvent as unknown as MouseEvent;
                x =
                  event.detail === 0
                    ? rect.width / 2
                    : event.clientX - rect.left;
                y =
                  event.detail === 0
                    ? rect.height / 2
                    : event.clientY - rect.top;
              }
              if (Number.isFinite(x) && Number.isFinite(y)) {
                onMapPoint(unproject(left + x * unit, top + y * unit));
              }
            }}
          />
        )}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 13,
            left: 14,
            backgroundColor: '#F9F7E8',
            borderRadius: 20,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 5,
            paddingHorizontal: 10,
          }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: '#2D6C5B',
            }}
          />
          <Text style={{ color: '#315A4E', fontWeight: '700', fontSize: 12 }}>
            {C.offline}
          </Text>
        </View>
        <View
          style={{
            position: 'absolute',
            right: 10,
            top: 12,
            alignItems: 'stretch',
            borderWidth: 1,
            borderColor: '#BABBA7',
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          {button(C.plus, '+', () => zoom(0.65))}
          {button(C.minus, '−', () => zoom(1 / 0.65))}
          {button(C.fit, C.fitShort, () =>
            setCamera(fit(points, allIds, aspect)),
          )}
        </View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 14,
            bottom: 12,
            backgroundColor: '#FFFBEE',
            padding: 4,
            borderRadius: 3,
          }}
        >
          <Text style={{ fontSize: 11, color: '#30554F', fontWeight: '600' }}>
            {gain > size.w * 0.3 ? '100' : '500'} {C.m}
          </Text>
          <View
            style={{
              height: 5,
              borderColor: '#31534C',
              borderBottomWidth: 2,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              width: gain > size.w * 0.3 ? gain / 5 : gain,
            }}
          />
        </View>
        <View
          style={{
            position: 'absolute',
            right: 10,
            bottom: 10,
            borderWidth: 1,
            borderColor: '#BABBA7',
            borderRadius: 9,
            overflow: 'hidden',
          }}
        >
          {button(C.fitRoute, C.fitRoute, () =>
            setCamera(fit(points, stopIds, aspect, true)),
          )}
        </View>
      </View>
      <View
        style={{
          backgroundColor: '#F2EFDF',
          paddingHorizontal: 12,
          paddingVertical: 5,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
        }}
      >
        {(
          [
            ['OpenFreeMap', 'https://openfreemap.org/'],
            ['© OpenMapTiles', 'https://openmaptiles.org/'],
            ['© OpenStreetMap', 'https://www.openstreetmap.org/copyright'],
          ] as const
        ).map(([name, url]) => (
          <Text
            key={name}
            accessibilityRole="link"
            onPress={() => {
              void Linking.openURL(url).catch(() => {});
            }}
            style={{
              fontSize: 11,
              color: '#52665D',
              textDecorationLine: 'underline',
              paddingVertical: 4,
            }}
          >
            {name}
          </Text>
        ))}
      </View>
    </View>
  );
}
