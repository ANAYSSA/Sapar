import React from 'react';
import Svg, { Path } from 'react-native-svg';

const paths = {
  guide:
    'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-8l-6 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M7 9h10 M7 12.5h6',
  play: 'M7 4l13 8-13 8V4z',
  plan: 'M3 19v-4l11-11 4 4L7 19H3z M12 6l4 4 M13 20h8',
  route:
    'M5 4a2 2 0 1 0 .01 0 M19 16a2 2 0 1 0 .01 0 M5 8v3a3 3 0 0 0 3 3h8a3 3 0 1 0 0-6h-4 M19 20v1',
  venues: 'M3 9l9-6 9 6H3z M5 11v7 M10 11v7 M15 11v7 M19 11v7 M3 21h18',
  data: 'M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3 M12 3v6 M7 9v6 M15 15v6',
  time: 'M12 2.5a9.5 9.5 0 1 0 .01 0 M12 6v6l4 2',
  arrow: 'M4 12h16 M14 6l6 6-6 6',
  back: 'M20 12H4 M10 6l-6 6 6 6',
  check: 'M4 12l5 5L20 6',
  music:
    'M9 18V6l10-2v12 M9 9l10-2 M9 18a3 2.5 0 1 1-3-2.5c1.5 0 3 .7 3 2.5 M19 16a3 2.5 0 1 1-3-2.5c1.5 0 3 .7 3 2.5',
  craft: 'M12 2l9 10-9 10-9-10 9-10z M12 7l4 5-4 5-4-5 4-5z',
  history: 'M3 21h18 M5 17h14 M6 9h12 M7 9v8m5-8v8m5-8v8 M3 8l9-5 9 5',
  ticket: 'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7z M15 7v2m0 2v2m0 2v2',
  walk: 'M14 3a1.7 1.7 0 1 0 .01 0 M7 13l2-4 4-2 2 5 4 2 M13 9l-2 6 4 5 M11 15l-5 6',
  pin: 'M12 21s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z M12 7a2 2 0 1 0 .01 0',
  chevron: 'M9 5l7 7-7 7',
  book: 'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3V4z M12 7v12',
  warn: 'M12 3l10 18H2L12 3z M12 9v5m0 3v.1',
  plus: 'M12 4v16 M4 12h16',
  archive: 'M4 7h16v13H4z M2 4h20v4H2z M9 12h6',
};
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 20,
  color = '#0B5D56',
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        fill="none"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export function themeIcon(theme: string): IconName {
  return theme === 'музыка'
    ? 'music'
    : theme === 'ремёсла'
      ? 'craft'
      : 'history';
}
