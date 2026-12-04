import { ru } from './ru';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  Path,
  Pattern,
  Polygon,
  Rect,
  Text as SText,
} from 'react-native-svg';
import { useRouter } from 'expo-router';
import { type Dataset, type HistoryEntry, type Result } from '../domain/types';
import { colors as c, serif } from './tokens';
import { Icon } from './icons';

const fixed: Record<string, [number, number]> = {
  S: [81, 207],
  C: [194, 138],
  A: [343, 67],
  B: [353, 194],
  D: [122, 57],
};
const lanes = [
  'M-30 159 L130 56 Q150 44 176 43 L477 19',
  'M-25 79 L79 19 L135 -14',
  'M-20 251 L84 204 L196 134 L282 91 L482 54',
  'M51 295 L191 199 L316 155 L472 119',
  'M173 290 L260 214 L375 189 L481 168',
  'M316 300 L384 256 L490 244',
  'M15 -12 L73 56 L114 115 L150 166 L207 262',
  'M107 -15 L155 43 L190 91 L211 128 L248 191 L298 284',
  'M230 -15 L250 35 L274 87 L301 145 L324 192 L373 278',
  'M349 -15 L368 30 L389 74 L404 125 L422 182 L466 260',
];
const trees = Array.from({ length: 43 }, (_, i) => ({
  x: (i * 83 + 29) % 435,
  y: (i * 61 + 22) % 245,
  r: 2 + (i % 4),
}));
function point(id: string, index: number, total: number): [number, number] {
  return (
    fixed[id] ?? [
      225 + Math.round(Math.sin((index * 2 * Math.PI) / total) * 143),
      126 + Math.round(Math.cos((index * 2 * Math.PI) / total) * 84),
    ]
  );
}
export function Atlas({
  data,
  result,
  history,
}: {
  data: Dataset;
  result: Result;
  history: HistoryEntry[];
}) {
  const router = useRouter();
  // Multiple routes may remain mounted in the same web document.
  const patternId = 'blocks' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const nodes = ['S', ...data.venues.map((v) => v.id)];
  const pts = Object.fromEntries(
    nodes.map((id, i) => [id, point(id, i, nodes.length)]),
  );
  const path = [
    'S',
    ...history.map((h) => h.id),
    ...result.stops.map((s) => s.id),
  ];
  const select = (id: string) => {
    if (id !== 'S') router.push({ pathname: '/venues', params: { id } });
  };
  return (
    <View
      style={{
        borderRadius: 21,
        overflow: 'hidden',
        backgroundColor: '#114F49',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          paddingHorizontal: 19,
          paddingTop: 16,
        }}
      >
        <Text style={{ fontFamily: serif, fontSize: 23, color: '#FFF6E6' }}>
          {ru.map.name}
        </Text>
        <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
          <Icon name="pin" color="#F2D9A7" size={15} />
          <Text style={{ fontSize: 12, color: '#FCEDD7' }}>
            {ru.map.caption}
          </Text>
        </View>
      </View>
      <View
        style={{
          width: '100%',
          aspectRatio: 2.18,
          minHeight: 145,
          maxHeight: 300,
        }}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 450 252"
          preserveAspectRatio="xMidYMid meet"
          accessible={false}
        >
          <Defs>
            <Pattern
              id={patternId}
              width="54"
              height="39"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-23)"
            >
              <Rect x="3" y="4" width="21" height="10" rx="2" fill="#28675D" />
              <Rect x="28" y="4" width="14" height="16" rx="2" fill="#236158" />
              <Path d="M4 21h11v4h10v8H4z" fill="#2B685E" />
              <Rect x="31" y="25" width="16" height="9" rx="2" fill="#326D60" />
            </Pattern>
          </Defs>
          <Rect width="450" height="252" fill={`url(#${patternId})`} />
          <Path
            d="M-12 214Q78 166 140 227T260 273"
            fill="none"
            stroke="#639C8D"
            strokeWidth="20"
            opacity=".7"
          />
          {trees.map((t, i) => (
            <Circle
              key={i}
              cx={t.x}
              cy={t.y}
              r={t.r}
              fill="#468272"
              stroke="#76A18A"
              strokeWidth=".8"
            />
          ))}
          {lanes.map((d, i) => (
            <G key={i}>
              <Path
                d={d}
                fill="none"
                stroke="#114F49"
                strokeWidth={i === 2 ? 11 : 7}
              />
              <Path
                d={d}
                fill="none"
                stroke="#4F8174"
                strokeWidth={i === 2 ? 2.2 : 1.2}
              />
            </G>
          ))}
          <Path d="M17 30l5-18 5 18-5-4z" fill="#EBDABE" />
          <SText x={22} y={41} fill="#EBDABE" fontSize={9} textAnchor="middle">
            С
          </SText>
          {path.slice(1).map((id, i) => {
            const a = pts[path[i]],
              b = pts[id];
            if (!a || !b) return null;
            const dx = b[0] - a[0],
              dy = b[1] - a[1],
              deg = (Math.atan2(dy, dx) * 180) / Math.PI,
              mid = [a[0] + dx * 0.53, a[1] + dy * 0.53];
            return (
              <G key={id}>
                <Line
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                  stroke="#F3CF83"
                  strokeWidth={3.5}
                  strokeDasharray={i < history.length ? '3 4' : undefined}
                />
                <Polygon
                  points="-5,-5 5,0 -5,5"
                  fill="#FFE4A4"
                  transform={`translate(${mid[0]} ${mid[1]}) rotate(${deg})`}
                />
              </G>
            );
          })}
          {nodes.map((id) => {
            const [x, y] = pts[id];
            const active = path.includes(id);
            return (
              <G key={id} onPress={() => select(id)}>
                <Circle cx={x} cy={y} r={23} fill="transparent" />
                <Circle
                  cx={x}
                  cy={y}
                  r={active ? 16 : 13}
                  fill={id === 'S' ? '#E3B66C' : active ? '#FEF3D9' : '#24594E'}
                  stroke={active ? '#F8E6B7' : '#A3B9A2'}
                  strokeWidth={2}
                />
                <SText
                  x={x}
                  y={y + 5.5}
                  textAnchor="middle"
                  fill={active ? '#174B40' : '#E4EACF'}
                  fontSize={16}
                  fontWeight="bold"
                >
                  {id}
                </SText>
              </G>
            );
          })}
        </Svg>
      </View>
      <View
        style={{
          borderTopColor: '#4C786A',
          borderTopWidth: 1,
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 7,
          paddingHorizontal: 17,
          paddingVertical: 10,
        }}
      >
        <Text style={{ color: '#FAF0DB', fontSize: 13, fontWeight: '600' }}>
          {ru.nav.route}
        </Text>
        {path.map((id, i) => (
          <React.Fragment key={id}>
            {i > 0 && <Icon name="arrow" color="#D9CBA8" size={13} />}
            <Pressable
              disabled={id === 'S'}
              accessibilityRole="button"
              accessibilityLabel={id === 'S' ? 'Старт S' : `Площадка ${id}`}
              onPress={() => select(id)}
              style={{ padding: 5, minWidth: 26, alignItems: 'center' }}
            >
              <Text style={{ fontWeight: '700', color: '#FFE4A4' }}>{id}</Text>
            </Pressable>
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}
