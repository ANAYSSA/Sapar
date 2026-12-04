import { LocalizedText as Text } from '../i18n';
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { Venue } from '../domain';
import { serif } from './tokens';

const plateColors = {
  music: ['#D9E9D9', '#245D4C'],
  craft: ['#EEDDB8', '#805A30'],
  history: ['#E5E2D3', '#505C4B'],
  archive: ['#D7E6E2', '#356555'],
};
export function VenuePlate({ venue }: { venue: Venue }) {
  const variant =
    venue.name === 'Аудиоархив'
      ? 'archive'
      : venue.theme === 'музыка'
        ? 'music'
        : venue.theme === 'ремёсла'
          ? 'craft'
          : 'history';
  const [paper, ink] = plateColors[variant];
  return (
    <View
      style={{
        height: 106,
        backgroundColor: paper,
        overflow: 'hidden',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 18,
        borderRadius: 12,
      }}
    >
      <View style={{ alignItems: 'flex-start', gap: 3 }}>
        <Text style={{ color: ink, fontSize: 14 }}>{venue.theme}</Text>
        <Text
          style={{
            color: ink,
            fontFamily: serif,
            fontSize: 44,
            lineHeight: 49,
          }}
        >
          {venue.id}
        </Text>
      </View>
      <Svg width={122} height={105} viewBox="0 0 140 110" accessible={false}>
        <G
          fill="none"
          stroke={ink}
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {variant === 'music' ? (
            <G transform="rotate(33 78 58)">
              <Path
                d="M73 51V7l2-3h7l1 5-3 43c1 9 9 19 9 28 0 12-6 19-15 19-10 0-16-7-16-16 0-13 13-23 15-32Z"
                fill={paper}
              />
              <Path d="M74 83l4-73m-7 75 4-71m-15 61 6 11m1-29 9 6m-3-17h7m-6-8h7m-5-7h5m-4-6h4m-5 58 4-4M69 84h12" />
              <Circle cx={75} cy={74} r={2.2} />
            </G>
          ) : variant === 'craft' ? (
            <G transform="rotate(-13 71 51)">
              <Path d="M27 17h88v73H27z M31 22h80v63H31z" />
              {[36, 48, 60, 72, 84, 96].map((x) => (
                <Path key={x} d={`M${x} 90v6m0-79v-6`} />
              ))}
              <Path d="M36 54l18-18 18 18-18 18-18-18zm17 0 6-6 6 6-6 6-6-6zm16-1 18-18 18 18-18 18-18-18zm10 0 7-7 7 7-7 7-7-7z M36 30h68M36 78h68" />
            </G>
          ) : variant === 'archive' ? (
            <G transform="rotate(-8 72 56)">
              <Rect x={19} y={25} width={103} height={63} rx={6} />
              <Path d="M25 31h90v35H25z M36 85l7-15h55l8 15z M48 78h42" />
              <Circle cx={48} cy={49} r={10} />
              <Circle cx={92} cy={49} r={10} />
              <Path d="M59 46h22v6H59z" />
              {[25, 116].map((x) => (
                <Circle key={x} cx={x} cy={80} r={1.3} />
              ))}
            </G>
          ) : (
            <G transform="rotate(-8 75 58)">
              <Path d="M22 39h26l5-9h29l7 9h29v42H22z M25 46h91 M26 72h18 M31 34h12v5H31z" />
              <Circle cx={73} cy={59} r={18} />
              <Circle cx={73} cy={59} r={12} />
              <Path d="M100 48h11v7h-11z" />
            </G>
          )}
        </G>
      </Svg>
    </View>
  );
}
