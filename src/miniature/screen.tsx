// "Astana in miniature": the training quarter's illustrated 3D style applied to the
// real left and right banks, built from OpenStreetMap outlines. Places come from the
// verified city catalogue; the fictional A–D case quarter stays one tab away.
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
} from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useLocale } from '../i18n';
import { Shell } from '../ui/shell';
import { Atlas } from '../ui/atlas';
import { useWalk } from '../state/context';
import { colors as c, serif } from '../ui/tokens';
import { applyReal, formatWindows, selectReal, useRealWalk } from '../city/real-store';
import { realCopy } from '../city/real-copy';
import { storyNote } from '../city/stories';
import type { Language } from '../city/model';
import { districtCamera, districtVenues, frame, routeLine, venueWorld, worldLine, type DistrictId, type Frame, type Paint } from './scene';
import { allPlaces, hoursOn, kinds, placeKind, shortName, story, summary, venueOf, walkOf, type Kind } from './places';

const copy = {
  ru: {
    title: 'Астана в миниатюре',
    lead: 'Объёмная модель двух районов по реальным контурам зданий, улиц, парков и реки. Наведите или нажмите на место, чтобы узнать о нём и добавить в прогулку.',
    left: 'Левый берег',
    right: 'Правый берег',
    case: 'Учебный квартал A–D',
    search: 'Найти место',
    all: 'Все',
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    turnLeft: 'Повернуть влево',
    turnRight: 'Повернуть вправо',
    reset: 'Сбросить вид',
    hint: 'Колесо или щипок — масштаб, перетаскивание — сдвиг',
    real: 'Реальное место',
    checked: 'данные проверены',
    address: 'Адрес',
    hours: 'Часы на',
    visit: 'Визит',
    min: 'мин',
    ticket: 'Билет',
    sources: 'Источники',
    add: 'Добавить в прогулку',
    remove: 'Убрать из прогулки',
    planner: 'Открыть в городском планировщике',
    walk: 'Ваша прогулка',
    empty: 'Добавьте места кнопкой «Добавить в прогулку» — линия пройдёт по реальным пешеходным путям.',
    walking: 'пешком',
    visits: 'визиты',
    total: 'всего',
    straight: 'по прямой',
    clear: 'Очистить',
    schedule: 'Построить расписание в планировщике',
    scheduleNote: 'Планировщик сам выберет порядок и проверит часы работы по темам этих мест.',
    up: 'Выше',
    down: 'Ниже',
    caseNote: 'Вымышленный квартал из задания хакатона: площадки A–D, их часы и расстояния условны. Это не реальные места Астаны.',
    caseOpen: 'Открыть учебный кейс полностью',
    model: 'Высоты зданий условные; контуры — OpenStreetMap.',
    heights: 'Высоты зданий стилизованы и не соответствуют реальным. Достоверны контуры, улицы и положение мест.',
    choose: 'Выберите место на модели или в поиске.',
    noResults: 'Ничего не найдено',
    outside: 'вне модели',
    unknown: 'Часы не подтверждены',
    closed: 'Закрыто',
    stop: 'остановка',
  },
  kk: {
    title: 'Астана шағын үлгіде',
    lead: 'Ғимараттардың, көшелердің, саябақтар мен өзеннің нақты контурлары бойынша екі ауданның көлемді үлгісі. Орын туралы білу және серуенге қосу үшін оны нұсқаңыз немесе басыңыз.',
    left: 'Сол жағалау',
    right: 'Оң жағалау',
    case: 'Оқу кварталы A–D',
    search: 'Орынды табу',
    all: 'Барлығы',
    zoomIn: 'Жақындату',
    zoomOut: 'Алыстату',
    turnLeft: 'Солға бұру',
    turnRight: 'Оңға бұру',
    reset: 'Көріністі қалпына келтіру',
    hint: 'Дөңгелек немесе екі саусақ — масштаб, сүйреу — жылжыту',
    real: 'Нақты орын',
    checked: 'деректер тексерілді',
    address: 'Мекенжай',
    hours: 'Жұмыс уақыты',
    visit: 'Сапар',
    min: 'мин',
    ticket: 'Билет',
    sources: 'Дереккөздер',
    add: 'Серуенге қосу',
    remove: 'Серуеннен алып тастау',
    planner: 'Қалалық жоспарлағышта ашу',
    walk: 'Сіздің серуеніңіз',
    empty: '«Серуенге қосу» батырмасымен орындар қосыңыз — сызық нақты жаяу жолдармен өтеді.',
    walking: 'жаяу',
    visits: 'сапарлар',
    total: 'барлығы',
    straight: 'түзу сызықпен',
    clear: 'Тазарту',
    schedule: 'Жоспарлағышта кесте құру',
    scheduleNote: 'Жоспарлағыш осы орындардың тақырыптары бойынша ретті өзі таңдап, жұмыс уақытын тексереді.',
    up: 'Жоғары',
    down: 'Төмен',
    caseNote: 'Хакатон тапсырмасындағы ойдан шығарылған квартал: A–D алаңдары, олардың уақыты мен қашықтығы шартты. Бұл Астананың нақты орындары емес.',
    caseOpen: 'Оқу кейсін толық ашу',
    model: 'Ғимарат биіктігі шартты; контурлар — OpenStreetMap.',
    heights: 'Ғимарат биіктігі стильдендірілген, нақты биіктік емес. Контурлар, көшелер және орындардың орны нақты.',
    choose: 'Үлгіден немесе іздеуден орын таңдаңыз.',
    noResults: 'Ештеңе табылмады',
    outside: 'үлгіден тыс',
    unknown: 'Уақыты расталмаған',
    closed: 'Жабық',
    stop: 'аялдама',
  },
  en: {
    title: 'Astana in miniature',
    lead: 'A 3D model of two districts built from real building outlines, streets, parks and the river. Hover or tap a place to read about it and add it to your walk.',
    left: 'Left bank',
    right: 'Right bank',
    case: 'Training quarter A–D',
    search: 'Find a place',
    all: 'All',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    turnLeft: 'Turn left',
    turnRight: 'Turn right',
    reset: 'Reset view',
    hint: 'Wheel or pinch to zoom, drag to move',
    real: 'Real place',
    checked: 'details checked',
    address: 'Address',
    hours: 'Hours on',
    visit: 'Visit',
    min: 'min',
    ticket: 'Admission',
    sources: 'Sources',
    add: 'Add to walk',
    remove: 'Remove from walk',
    planner: 'Open in the city planner',
    walk: 'Your walk',
    empty: 'Add places with “Add to walk”: the line follows real footpaths.',
    walking: 'walking',
    visits: 'visits',
    total: 'total',
    straight: 'straight line',
    clear: 'Clear',
    schedule: 'Build a schedule in the planner',
    scheduleNote: 'The planner picks the order itself and checks opening hours for the themes of these places.',
    up: 'Earlier',
    down: 'Later',
    caseNote: 'The hackathon brief’s fictional quarter: venues A–D, their hours and distances are made up. These are not real places in Astana.',
    caseOpen: 'Open the full training case',
    model: 'Building heights are stylised; outlines from OpenStreetMap.',
    heights: 'Building heights are stylised, not real. Outlines, streets and place positions are real.',
    choose: 'Pick a place on the model or in search.',
    noResults: 'Nothing found',
    outside: 'off the model',
    unknown: 'Hours not confirmed',
    closed: 'Closed',
    stop: 'stop',
  },
} as const;
type Copy = (typeof copy)[Language];
const STORE = 'sapar.miniature.walk';
const ink = c.ink,
  line = '#D9D0BA',
  card = '#FFFDF6';
const districtOf = (id: string): DistrictId | undefined =>
  districtVenues.left.includes(id) ? 'left' : districtVenues.right.includes(id) ? 'right' : undefined;
const nameOf = (id: string, language: Language) => venueOf(id).name[language];

function Chip({ label, active, onPress, color, a11y }: { label: string; active: boolean; onPress: () => void; color?: string; a11y?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={a11y ?? label}
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({
        minHeight: 38,
        paddingHorizontal: 12,
        borderRadius: 99,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: active ? (color ?? c.canopy) : line,
        backgroundColor: active ? (color ?? c.canopy) : pressed || hovered ? '#EFEADD' : card,
      })}
    >
      <Text style={{ fontSize: 14, fontWeight: '600', color: active ? '#FFFDF6' : ink }}>{label}</Text>
    </Pressable>
  );
}
function Tool({ label, glyph, onPress }: { label: string; glyph: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? '#E4DCC6' : hovered ? '#F3EEDF' : card,
      })}
    >
      <Text style={{ fontSize: 20, color: ink, fontWeight: '700' }}>{glyph}</Text>
    </Pressable>
  );
}

// The drawing is the expensive part: it only changes with the district, the camera
// angle, the size and the colour state, never while the visitor pans or zooms.
const Drawing = memo(function Drawing({ f, id }: { f: Frame; id: string }) {
  const paint = (p: Paint, i: number) => (
    <Path key={i} d={p.d} fill={p.fill} stroke={p.stroke ?? 'none'} strokeWidth={0.25} strokeLinejoin="round" fillRule={p.rule} />
  );
  const s = f.width;
  return (
    <>
      <Defs>
        <ClipPath id={id}>
          <Path d={f.clip} />
        </ClipPath>
      </Defs>
      {f.plate.map(paint)}
      <G clipPath={`url(#${id})`}>
        <Path d={f.water} fill="#9CC3BC" />
        <Path d={f.green} fill="#C6D3A2" />
        <Path d={f.roads} fill="none" stroke="#FBF6E8" strokeWidth={s * 1.6} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={f.streets} fill="none" stroke="#FBF6E8" strokeWidth={s * 0.8} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={f.paths} fill="none" stroke="#E2D6B6" strokeWidth={s * 0.35} strokeDasharray="2 2" />
        <Path d={f.trees} fill="#000000" opacity={0.12} />
        <Path d={f.treeTops} fill="#5E8B5A" stroke="#476F45" strokeWidth={0.3} />
        {f.solids.map(paint)}
      </G>
    </>
  );
});

type View3 = { z: number; tx: number; ty: number };
function Miniature({
  district,
  width,
  height,
  t,
  language,
  selected,
  filter,
  stops,
  focus,
  select,
}: {
  district: DistrictId;
  width: number;
  height: number;
  t: Copy;
  language: Language;
  selected: string | null;
  filter: Kind | null;
  stops: string[];
  focus: { id: string; n: number } | null;
  select: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [view, setView] = useState<View3>({ z: 1, tx: 0, ty: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const angle = ((27 + step * 30) * Math.PI) / 180;
  const f = useMemo(
    () =>
      frame(district, angle, width, height, {
        accent: (v) => (v === selected ? 'selected' : filter && placeKind(v) !== filter ? 'dim' : 'match'),
      }),
    [district, angle, width, height, selected, filter],
  );
  // Walking legs between the visitor's stops that lie in this district.
  const route = useMemo(() => {
    const cam = districtCamera(district, angle, width, height);
    const walk = walkOf(stops);
    return walk.legs
      .filter((l) => districtOf(l.from) === district || districtOf(l.to) === district)
      .map((l) =>
        l.geometry
          ? routeLine(district, cam, l.geometry)
          : worldLine(cam, [venueWorld(district, l.from), venueWorld(district, l.to)]),
      );
  }, [district, angle, width, height, stops]);
  // Keep the plate in view: centred while it is smaller than the window, otherwise
  // no further than its edges.
  const bounds = f.bounds;
  const clamp = useCallback(
    (v: View3): View3 => {
      const z = Math.max(1, Math.min(6, v.z));
      const axis = (t: number, lo: number, hi: number, size: number) => {
        const a = size - hi * z,
          b = -lo * z;
        return a > b ? (a + b) / 2 : Math.min(b, Math.max(a, t));
      };
      return { z, tx: axis(v.tx, bounds.x0, bounds.x1, width), ty: axis(v.ty, bounds.y0, bounds.y1, height) };
    },
    [width, height, bounds],
  );
  const zoomAt = useCallback(
    (factor: number, px = width / 2, py = height / 2) =>
      setView((v) => {
        const z = Math.max(1, Math.min(6, v.z * factor));
        return clamp({ z, tx: px - ((px - v.tx) * z) / v.z, ty: py - ((py - v.ty) * z) / v.z });
      }),
    [width, height, clamp],
  );
  // Phones start closer in, around the selected place, so that labels have room.
  useEffect(() => {
    const z = width < 600 ? 1.8 : 1;
    const a = (selected && f.anchors[selected]) || { x: width / 2, y: height / 2 };
    setView(clamp({ z, tx: width / 2 - a.x * z, ty: height / 2 - a.y * z }));
    // Only a new district or size resets the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [district, width, height]);
  // Bring a place picked in search or the list into view.
  useEffect(() => {
    if (!focus || districtOf(focus.id) !== district) return;
    const a = f.anchors[focus.id];
    if (!a) return;
    setView((v) => {
      const z = Math.max(v.z, 2.4);
      return clamp({ z, tx: width / 2 - a.x * z, ty: height / 2 - a.y * z });
    });
    // Only a new focus request moves the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  // Wheel zoom on the web, around the pointer.
  const box = useRef<React.ElementRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = box.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = node.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0018), e.clientX - r.left, e.clientY - r.top);
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [zoomAt]);
  // Drag to move, two fingers to pinch. A short tap still reaches the markers.
  const start = useRef({ view, pinch: 0, mid: { x: 0, y: 0 } });
  const viewRef = useRef(view);
  viewRef.current = view;
  const pan = useMemo(() => {
    const spread = (e: GestureResponderEvent) => {
      const [a, b] = e.nativeEvent.touches;
      return a && b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
    };
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (e, g) => e.nativeEvent.touches?.length >= 2 || Math.hypot(g.dx, g.dy) > 6,
      onPanResponderGrant: (e) => {
        start.current = { view: viewRef.current, pinch: spread(e), mid: { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY } };
      },
      onPanResponderMove: (e, g) => {
        const s = start.current;
        const d = spread(e);
        if (d && s.pinch) {
          const z = Math.max(1, Math.min(6, (s.view.z * d) / s.pinch));
          const px = s.mid.x,
            py = s.mid.y;
          setView(clamp({ z, tx: px - ((px - s.view.tx) * z) / s.view.z + g.dx, ty: py - ((py - s.view.ty) * z) / s.view.z + g.dy }));
        } else if (d && !s.pinch) start.current = { ...s, view: viewRef.current, pinch: d };
        else setView(clamp({ ...s.view, tx: s.view.tx + g.dx, ty: s.view.ty + g.dy }));
      },
      onPanResponderTerminationRequest: () => false,
    });
  }, [clamp]);
  const turn = (d: number) => setStep((n) => (n + d + 12) % 12);
  const narrow = width < 600;
  const at = (p: { x: number; y: number }) => ({ x: p.x * view.z + view.tx, y: p.y * view.z + view.ty });
  // Labels: names where there is room, a dot where there is not.
  const ids = districtVenues[district];
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  const markers = ids
    .map((id) => ({ id, p: at(f.anchors[id] ?? { x: -99, y: -99 }) }))
    .filter(({ p }) => p.x > -40 && p.y > -40 && p.x < width + 40 && p.y < height + 40)
    .sort((a, b) => (a.id === selected ? 1 : b.id === selected ? -1 : a.p.y - b.p.y))
    .map(({ id, p }) => {
      const name = shortName(nameOf(id, language), width < 520 ? 16 : 24);
      const w = 34 + name.length * 7.1,
        h = 30;
      const x = Math.min(width - w - (narrow ? 4 : 62), Math.max(4, p.x - 15)),
        y = Math.max(narrow ? 60 : 4, p.y - h - 10);
      const clash = placed.some((o) => x < o.x + o.w + 4 && x + w + 4 > o.x && y < o.y + o.h + 2 && y + h + 2 > o.y);
      const label = id === selected || hover === id || !clash;
      if (label) placed.push({ x, y, w, h });
      return { id, p, name, x, y, w, label };
    });
  const preview = hover && hover !== selected ? markers.find((m) => m.id === hover) : undefined;
  const scale = (n: number) => (Math.abs(n) < 0.001 ? '0' : n.toFixed(2));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: '#F2ECDC', borderRadius: 18 }}>
      <View ref={box} style={{ width, height }} {...pan.panHandlers}>
        <Svg width={width} height={height} accessibilityLabel={t.title}>
          <G transform={`translate(${scale(view.tx)} ${scale(view.ty)}) scale(${scale(view.z)})`}>
            <Drawing f={f} id={'mini-' + district} />
            {route.map((d, i) => (
              <G key={i}>
                <Path d={d} fill="none" stroke="#FFFDF6" strokeWidth={5 / view.z} strokeLinecap="round" strokeLinejoin="round" />
                <Path d={d} fill="none" stroke="#086357" strokeWidth={2.6 / view.z} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${7 / view.z} ${4 / view.z}`} />
              </G>
            ))}
          </G>
        </Svg>
        {markers.map((m) => {
          const kind = kinds[placeKind(m.id)];
          const on = m.id === selected,
            order = stops.indexOf(m.id);
          const faded = !!filter && placeKind(m.id) !== filter && !on;
          return (
            <React.Fragment key={m.id}>
              <View
                pointerEvents="none"
                style={{ position: 'absolute', left: m.p.x - 1, top: Math.min(m.p.y, m.y + 30), width: 2, height: Math.max(0, m.p.y - m.y - 30), backgroundColor: on ? c.canopy : '#7B6A4C', opacity: faded ? 0.25 : 0.7 }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${nameOf(m.id, language)}, ${kind.name[language]}`}
                accessibilityState={{ selected: on }}
                onPress={() => select(m.id)}
                onHoverIn={() => setHover(m.id)}
                onHoverOut={() => setHover((h) => (h === m.id ? null : h))}
                onFocus={() => setHover(m.id)}
                onBlur={() => setHover((h) => (h === m.id ? null : h))}
                style={{
                  position: 'absolute',
                  left: m.label ? m.x : m.p.x - 13,
                  top: m.label ? m.y : m.p.y - 36,
                  height: 30,
                  minWidth: 30,
                  paddingLeft: 3,
                  paddingRight: m.label ? 10 : 3,
                  borderRadius: 15,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: on ? c.canopy : card,
                  borderWidth: 1,
                  borderColor: on ? c.canopy : hover === m.id ? kind.color : '#CDBF9E',
                  opacity: faded ? 0.4 : 1,
                  transform: [{ scale: hover === m.id || on ? 1.06 : 1 }],
                  shadowColor: '#3A2E14',
                  shadowOpacity: 0.18,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 2 },
                  zIndex: on ? 3 : hover === m.id ? 2 : 1,
                }}
              >
                <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: order >= 0 ? c.gold : kind.color, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: order >= 0 ? c.canopy : '#FFFDF6', fontSize: 12, fontWeight: '800' }}>{order >= 0 ? order + 1 : kind.glyph}</Text>
                </View>
                {m.label && (
                  <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '600', color: on ? '#FFFDF6' : ink }}>
                    {m.name}
                  </Text>
                )}
              </Pressable>
            </React.Fragment>
          );
        })}
        {preview && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: Math.max(8, Math.min(width - 268, preview.p.x - 130)),
              top: preview.y > 170 ? preview.y - 136 : preview.y + 38,
              width: 260,
              padding: 12,
              gap: 6,
              borderRadius: 14,
              backgroundColor: card,
              borderWidth: 1,
              borderColor: line,
              shadowColor: '#3A2E14',
              shadowOpacity: 0.2,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
              zIndex: 5,
            }}
          >
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: kinds[placeKind(preview.id)].color, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#FFFDF6', fontSize: 18 }}>{kinds[placeKind(preview.id)].glyph}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={{ fontFamily: serif, fontSize: 16, lineHeight: 20, color: ink }}>
                  {nameOf(preview.id, language)}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: kinds[placeKind(preview.id)].color }}>
                  {kinds[placeKind(preview.id)].name[language]} · {venueOf(preview.id).typical_visit_minutes} {t.min}
                </Text>
              </View>
            </View>
            {!!summary(preview.id, language) && (
              <Text numberOfLines={3} style={{ fontSize: 13, lineHeight: 18, color: '#3E534F' }}>
                {summary(preview.id, language)}
              </Text>
            )}
          </View>
        )}
      </View>
      <View style={{ position: 'absolute', right: 10, top: 10, flexDirection: narrow ? 'row' : 'column', gap: 8 }}>
        {[
          [
            [t.zoomIn, '+', () => zoomAt(1.5)],
            [t.zoomOut, '−', () => zoomAt(1 / 1.5)],
          ],
          [
            [t.turnLeft, '↺', () => turn(1)],
            [t.turnRight, '↻', () => turn(-1)],
            [
              t.reset,
              '⌂',
              () => {
                setView(clamp({ z: 1, tx: 0, ty: 0 }));
                setStep(0);
              },
            ],
          ],
        ].map((group, g) => (
          <View key={g} style={{ flexDirection: narrow ? 'row' : 'column', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: line, backgroundColor: card }}>
            {group.map(([label, glyph, action], i) => (
              <React.Fragment key={label as string}>
                {i > 0 && <View style={narrow ? { width: 1, backgroundColor: line } : { height: 1, backgroundColor: line }} />}
                <Tool label={label as string} glyph={glyph as string} onPress={action as () => void} />
              </React.Fragment>
            ))}
          </View>
        ))}
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 10, bottom: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, backgroundColor: 'rgba(255,253,246,0.88)' }}>
        <Text style={{ fontSize: 12, color: '#4B5A50' }}>{width < 520 ? t.model : t.hint + ' · ' + t.model}</Text>
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 7, borderTopWidth: 1, borderColor: '#EAE2CD' }}>
      <Text style={{ width: 92, fontSize: 13, color: '#5E6B62', fontWeight: '600' }}>{label}</Text>
      <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: ink }}>{value}</Text>
    </View>
  );
}
function Action({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 46,
        paddingHorizontal: 16,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: primary ? (pressed ? '#E0AE58' : c.gold) : pressed ? '#EFEADD' : 'transparent',
        borderWidth: primary ? 0 : 1.5,
        borderColor: c.canopy,
      })}
    >
      <Text style={{ fontSize: 15, fontWeight: '700', color: c.canopy, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

function Detail({ id, t, language, date, inWalk, toggle, openPlanner }: { id: string; t: Copy; language: Language; date: string; inWalk: boolean; toggle: () => void; openPlanner: () => void }) {
  const v = venueOf(id),
    kind = kinds[placeKind(id)],
    r = realCopy(language);
  const hours = v.access_type === 'exterior_only' && !v.hours ? null : hoursOn(id, date);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 10, height: 28, borderRadius: 99, backgroundColor: kind.color }}>
          <Text style={{ color: '#FFFDF6', fontSize: 13 }}>{kind.glyph}</Text>
          <Text style={{ color: '#FFFDF6', fontSize: 12.5, fontWeight: '700' }}>{kind.name[language]}</Text>
        </View>
        {v.tags.slice(0, 3).map((tag) => (
          <Text key={tag} style={{ fontSize: 12.5, color: '#5E6B62', paddingHorizontal: 8, height: 28, lineHeight: 28, borderRadius: 99, borderWidth: 1, borderColor: line }}>
            {r.tag(tag)}
          </Text>
        ))}
      </View>
      <Text accessibilityRole="header" style={{ fontFamily: serif, fontSize: 26, lineHeight: 31, color: ink }}>
        {v.name[language]}
      </Text>
      <Text style={{ fontSize: 12.5, color: '#086357', fontWeight: '700' }}>
        ● {t.real} · {t.checked} {v.verified_on}
      </Text>
      {!!summary(id, language) && <Text style={{ fontFamily: serif, fontSize: 17, lineHeight: 24, color: ink }}>{summary(id, language)}</Text>}
      {!!story(id, language) && <Text style={{ fontSize: 15, lineHeight: 23, color: '#2E4340' }}>{story(id, language)}</Text>}
      <Text style={{ fontSize: 12, color: '#6E6A5C' }}>{storyNote[language]}</Text>
      <View>
        <Fact label={t.address} value={v.address} />
        <Fact label={`${t.hours} ${date.slice(8, 10)}.${date.slice(5, 7)}`} value={formatWindows(hours, t.closed, t.unknown)} />
        <Fact label={t.visit} value={`≈ ${v.typical_visit_minutes} ${t.min}`} />
        {v.ticket.kind !== 'unknown' && <Fact label={t.ticket} value={[r.w(v.ticket.kind), v.ticket.price].filter(Boolean).join(' · ')} />}
        {v.sources.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 7, borderTopWidth: 1, borderColor: '#EAE2CD' }}>
            <Text style={{ width: 92, fontSize: 13, color: '#5E6B62', fontWeight: '600' }}>{t.sources}</Text>
            <View style={{ flex: 1, gap: 4 }}>
              {v.sources.slice(0, 3).map((s) => (
                <Text key={s.url} accessibilityRole="link" onPress={() => Linking.openURL(s.url)} numberOfLines={1} style={{ fontSize: 13.5, color: '#086357', textDecorationLine: 'underline' }}>
                  {new URL(s.url).hostname.replace(/^www\./, '')}
                </Text>
              ))}
            </View>
          </View>
        )}
      </View>
      <Action primary label={inWalk ? t.remove : t.add} onPress={toggle} />
      <Action label={t.planner} onPress={openPlanner} />
    </View>
  );
}

function WalkPanel({ stops, t, language, setStops, select, schedule }: { stops: string[]; t: Copy; language: Language; setStops: (s: string[]) => void; select: (id: string) => void; schedule: () => void }) {
  const walk = useMemo(() => walkOf(stops), [stops]);
  const move = (i: number, d: number) => {
    const next = [...stops];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setStops(next);
  };
  return (
    <View style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={{ fontSize: 17, fontWeight: '800', color: ink }}>
        {t.walk}
      </Text>
      {!stops.length ? (
        <Text style={{ fontSize: 14, lineHeight: 20, color: '#5E6B62' }}>{t.empty}</Text>
      ) : (
        <>
          {stops.map((id, i) => {
            const legIn = walk.legs[i - 1];
            return (
              <View key={id} style={{ gap: 6 }}>
                {legIn && (
                  <Text style={{ fontSize: 12.5, color: '#5E6B62', paddingLeft: 34 }}>
                    ↓ {legIn.minutes} {t.min} {t.walking} · {(legIn.meters / 1000).toFixed(1)} km{legIn.method === 'straight' ? ' · ' + t.straight : ''}
                  </Text>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c.gold, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontWeight: '800', color: c.canopy }}>{i + 1}</Text>
                  </View>
                  <Pressable accessibilityRole="button" onPress={() => select(id)} style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ fontSize: 14.5, fontWeight: '600', color: ink }}>
                      {nameOf(id, language)}
                    </Text>
                    <Text style={{ fontSize: 12.5, color: '#5E6B62' }}>
                      {t.visit} ≈ {venueOf(id).typical_visit_minutes} {t.min}
                      {!districtOf(id) ? ' · ' + t.outside : ''}
                    </Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${t.up}: ${nameOf(id, language)}`} disabled={!i} onPress={() => move(i, -1)} style={{ width: 34, height: 40, alignItems: 'center', justifyContent: 'center', opacity: i ? 1 : 0.3 }}>
                    <Text style={{ fontSize: 16, color: ink }}>↑</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${t.down}: ${nameOf(id, language)}`} disabled={i === stops.length - 1} onPress={() => move(i, 1)} style={{ width: 34, height: 40, alignItems: 'center', justifyContent: 'center', opacity: i < stops.length - 1 ? 1 : 0.3 }}>
                    <Text style={{ fontSize: 16, color: ink }}>↓</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${t.remove}: ${nameOf(id, language)}`} onPress={() => setStops(stops.filter((s) => s !== id))} style={{ width: 34, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 18, color: '#842D28' }}>×</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
            {[
              [t.walking, walk.walking],
              [t.visits, walk.visiting],
              [t.total, walk.walking + walk.visiting],
            ].map(([k, v]) => (
              <View key={k as string} style={{ flex: 1, minWidth: 86, padding: 10, borderRadius: 12, backgroundColor: k === t.total ? c.canopy : '#EFEADD' }}>
                <Text style={{ fontSize: 12, color: k === t.total ? '#CFDED0' : '#5E6B62' }}>{k}</Text>
                <Text style={{ fontSize: 18, fontWeight: '800', color: k === t.total ? '#FFFDF6' : ink }}>
                  {Math.floor((v as number) / 60) ? `${Math.floor((v as number) / 60)} ч ${(v as number) % 60}` : v} {t.min}
                </Text>
              </View>
            ))}
          </View>
          <Action primary label={t.schedule} onPress={schedule} />
          <Text style={{ fontSize: 12.5, lineHeight: 18, color: '#5E6B62' }}>{t.scheduleNote}</Text>
          <Action label={t.clear} onPress={() => setStops([])} />
        </>
      )}
    </View>
  );
}

export default function Quarter() {
  const { language } = useLocale();
  const t = copy[language];
  const router = useRouter();
  const { width: screen, height: screenHeight } = useWindowDimensions();
  const real = useRealWalk();
  const { w, result } = useWalk();
  const [district, setDistrict] = useState<DistrictId | 'case'>('left');
  const [selected, setSelected] = useState<string | null>('bayterek');
  const [filter, setFilter] = useState<Kind | null>(null);
  const [query, setQuery] = useState('');
  const [stops, setStopsState] = useState<string[]>([]);
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const [mapWidth, setMapWidth] = useState(0);
  const wide = screen >= 980;
  useEffect(() => {
    AsyncStorage.getItem(STORE)
      .then((s) => {
        const list = s ? (JSON.parse(s) as unknown) : [];
        if (Array.isArray(list)) setStopsState(list.filter((id): id is string => typeof id === 'string' && allPlaces.some((p) => p.id === id)));
      })
      .catch(() => undefined);
  }, []);
  const setStops = (next: string[]) => {
    setStopsState(next);
    AsyncStorage.setItem(STORE, JSON.stringify(next)).catch(() => undefined);
  };
  const pick = (id: string) => {
    const d = districtOf(id);
    if (d && d !== district) setDistrict(d);
    setSelected(id);
    setFocus((f) => ({ id, n: (f?.n ?? 0) + 1 }));
    setQuery('');
  };
  const date = real.input.date;
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return allPlaces
      .filter((p) => [p.name.ru, p.name.kk, p.name.en, p.address].some((s) => s.toLowerCase().includes(q)))
      .slice(0, 6)
      .map((p) => p.id);
  }, [query]);
  const present = useMemo(
    () => (district === 'case' ? [] : (Object.keys(kinds) as Kind[]).filter((k) => districtVenues[district].some((id) => placeKind(id) === k))),
    [district],
  );
  const openPlanner = (id: string) => {
    selectReal(id);
    router.push({ pathname: '/city', params: { mode: 'real' } });
  };
  const schedule = () => {
    const tags = [...new Set(stops.flatMap((id) => venueOf(id).tags))];
    const walk = walkOf(stops);
    applyReal({ ...real.input, tags, budget: Math.min(600, Math.max(real.input.budget, walk.walking + walk.visiting + 30)) });
    router.push({ pathname: '/city', params: { mode: 'real', view: 'result' } });
  };
  const mapHeight = wide ? Math.round(Math.min(760, Math.max(460, Math.min(screenHeight - 200, mapWidth * 0.68)))) : Math.round(Math.max(380, Math.min(540, mapWidth * 1.1)));
  const toggle = (id: string) => setStops(stops.includes(id) ? stops.filter((s) => s !== id) : [...stops, id]);
  const panel =
    district === 'case' ? null : (
      <View style={{ gap: 22 }}>
        <View style={{ padding: 18, borderRadius: 18, backgroundColor: card, borderWidth: 1, borderColor: line }}>
          {selected ? (
            <Detail id={selected} t={t} language={language} date={date} inWalk={stops.includes(selected)} toggle={() => toggle(selected)} openPlanner={() => openPlanner(selected)} />
          ) : (
            <Text style={{ fontSize: 15, color: '#5E6B62' }}>{t.choose}</Text>
          )}
        </View>
        <View style={{ padding: 18, borderRadius: 18, backgroundColor: card, borderWidth: 1, borderColor: line }}>
          <WalkPanel stops={stops} t={t} language={language} setStops={setStops} select={pick} schedule={schedule} />
        </View>
      </View>
    );
  return (
    <Shell>
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontFamily: serif, fontSize: wide ? 38 : 28, lineHeight: wide ? 44 : 34, color: ink }}>
          {t.title}
        </Text>
        <Text style={{ fontSize: 15.5, lineHeight: 23, color: '#3E534F', maxWidth: 760 }}>{t.lead}</Text>
        <Text style={{ fontSize: 13.5, lineHeight: 19, color: '#6A4A12', fontWeight: '600', maxWidth: 760 }}>⚠ {t.heights}</Text>
      </View>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['left', 'right', 'case'] as const).map((d) => (
          <Pressable
            key={d}
            accessibilityRole="tab"
            accessibilityState={{ selected: district === d }}
            onPress={() => {
              setDistrict(d);
              setFilter(null);
              if (d !== 'case' && selected && districtOf(selected) !== d) setSelected(districtVenues[d][0]);
            }}
            style={{
              minHeight: 44,
              paddingHorizontal: 16,
              borderRadius: 12,
              justifyContent: 'center',
              backgroundColor: district === d ? c.canopy : card,
              borderWidth: 1,
              borderColor: district === d ? c.canopy : line,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: '700', color: district === d ? '#FFFDF6' : ink }}>
              {t[d]}
              {d !== 'case' ? ` · ${districtVenues[d].length}` : ''}
            </Text>
          </Pressable>
        ))}
      </View>
      {district !== 'case' && (
        <View style={{ gap: 10, zIndex: 10 }}>
          <View style={{ zIndex: 10 }}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t.search}
              placeholderTextColor="#7A8580"
              accessibilityLabel={t.search}
              style={{ height: 46, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: line, backgroundColor: card, fontSize: 16, color: ink, maxWidth: 520 }}
            />
            {query.trim().length >= 2 && (
              <View style={{ position: 'absolute', top: 50, left: 0, right: 0, maxWidth: 520, borderRadius: 12, borderWidth: 1, borderColor: line, backgroundColor: card, overflow: 'hidden', zIndex: 20, shadowColor: '#3A2E14', shadowOpacity: 0.18, shadowRadius: 12 }}>
                {results.length ? (
                  results.map((id) => (
                    <Pressable key={id} accessibilityRole="button" onPress={() => pick(id)} style={({ pressed }) => ({ padding: 12, flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: pressed ? '#EFEADD' : card, borderTopWidth: 1, borderColor: '#EFE7D3' })}>
                      <Text style={{ width: 22, textAlign: 'center', color: kinds[placeKind(id)].color, fontSize: 15 }}>{kinds[placeKind(id)].glyph}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 15, color: ink }}>{nameOf(id, language)}</Text>
                        <Text style={{ fontSize: 12.5, color: '#5E6B62' }}>
                          {kinds[placeKind(id)].name[language]} · {districtOf(id) ? t[districtOf(id)!] : t.outside}
                        </Text>
                      </View>
                    </Pressable>
                  ))
                ) : (
                  <Text style={{ padding: 12, color: '#5E6B62' }}>{t.noResults}</Text>
                )}
              </View>
            )}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            <Chip label={t.all} active={!filter} onPress={() => setFilter(null)} />
            {present.map((k) => (
              <Chip key={k} label={`${kinds[k].glyph}  ${kinds[k].name[language]}`} a11y={kinds[k].name[language]} color={kinds[k].color} active={filter === k} onPress={() => setFilter(filter === k ? null : k)} />
            ))}
          </ScrollView>
        </View>
      )}
      {district === 'case' ? (
        <View style={{ gap: 12 }}>
          <View style={{ padding: 14, borderRadius: 14, backgroundColor: '#F5E6C4', borderWidth: 1, borderColor: '#E3CB92' }}>
            <Text style={{ fontSize: 14.5, lineHeight: 21, color: '#5A3E17' }}>{t.caseNote}</Text>
          </View>
          <Atlas data={w.data} result={result} history={w.history} />
          <Action label={t.caseOpen} onPress={() => router.push({ pathname: '/city', params: { mode: 'case' } })} />
        </View>
      ) : (
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20, alignItems: 'flex-start' }}>
          <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%' }} onLayout={(e) => setMapWidth(Math.round(e.nativeEvent.layout.width))}>
            {mapWidth > 0 && (
              <Miniature district={district} width={mapWidth} height={mapHeight} t={t} language={language} selected={selected} filter={filter} stops={stops} focus={focus} select={pick} />
            )}
          </View>
          <View style={{ width: wide ? 390 : '100%' }}>{panel}</View>
        </View>
      )}
    </Shell>
  );
}
