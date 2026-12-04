import React, { useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, G, Path, Polyline } from 'react-native-svg';
import region from '../../city/region.json';
import { useLocale } from '../../i18n';
import { Icon, type IconName } from '../../ui/icons';
import { colors as c, serif } from '../../ui/tokens';
import { allPoints } from './data';
import { useEased } from './motion';

// Landing palette: the brand tokens plus two editorial accents.
export const tone = {
  ...c,
  night: '#0E302D',
  ivory: '#FBF8EF',
  sand: '#EFE7D3',
  rule: '#D9D2BE',
  mutedOnDark: '#BFD3C8',
};

/** Plain text that carries the interface language for screen readers. */
export function Txt({ style, ...props }: TextProps & { style?: StyleProp<TextStyle> }) {
  const { language } = useLocale();
  const lang = Platform.OS === 'web' ? { lang: language } : { accessibilityLanguage: language };
  return <Text {...lang} {...props} style={style} />;
}

export function Eyebrow({ children, dark = false }: { children: string; dark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ width: 26, height: 1.5, backgroundColor: dark ? tone.gold : tone.brass }} />
      <Txt
        style={{
          fontSize: 12.5,
          fontWeight: '700',
          letterSpacing: 1.6,
          textTransform: 'uppercase',
          color: dark ? tone.gold : tone.brass,
        }}
      >
        {children}
      </Txt>
    </View>
  );
}

export function SectionHead({
  eyebrow,
  title,
  intro,
  wide,
  aside,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  wide: boolean;
  aside?: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: wide ? 'row' : 'column',
        alignItems: wide ? 'flex-end' : 'flex-start',
        justifyContent: 'space-between',
        gap: wide ? 32 : 14,
      }}
    >
      <View style={{ gap: 12, flexShrink: 1, maxWidth: 760 }}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Txt
          accessibilityRole="header"
          style={{
            fontFamily: serif,
            fontSize: wide ? 46 : 32,
            lineHeight: wide ? 52 : 38,
            letterSpacing: wide ? -1.2 : -0.6,
            color: tone.ink,
          }}
        >
          {title}
        </Txt>
        {intro && (
          <Txt style={{ fontSize: wide ? 17 : 15, lineHeight: wide ? 26 : 22, color: tone.muted }}>
            {intro}
          </Txt>
        )}
      </View>
      {aside}
    </View>
  );
}

type Variant = 'gold' | 'onDark' | 'solid' | 'outline' | 'link' | 'linkOnDark';
const look: Record<Variant, { bg: string; hover: string; fg: string; border?: string }> = {
  gold: { bg: '#F6D48F', hover: '#F1C276', fg: '#173D34' },
  onDark: { bg: 'transparent', hover: 'rgba(251,248,239,0.10)', fg: '#FBF8EF', border: 'rgba(251,248,239,0.55)' },
  solid: { bg: c.green, hover: c.canopy, fg: '#FFFFFF' },
  outline: { bg: 'transparent', hover: c.mint, fg: c.green, border: c.green },
  link: { bg: 'transparent', hover: 'transparent', fg: c.green },
  linkOnDark: { bg: 'transparent', hover: 'transparent', fg: '#E3EDE6' },
};

/** Button with a hover tint, a nudging arrow and a gentle press scale. */
export function Action({
  children,
  onPress,
  variant = 'solid',
  icon,
  arrow = true,
  disabled = false,
  label,
  style,
}: {
  children: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  arrow?: boolean;
  disabled?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const [focus, setFocus] = useState(false);
  const h = useEased(hover && !disabled, 180);
  const p = useEased(down && !disabled, 120);
  const s = look[variant];
  return (
    <Pressable
      accessibilityRole={variant.startsWith('link') ? 'link' : 'button'}
      accessibilityLabel={label ?? children}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={[{ alignSelf: 'flex-start', borderRadius: 12, opacity: disabled ? 0.45 : 1 }, style]}
    >
      <Animated.View
        style={{
          minHeight: variant.startsWith('link') ? 44 : 52,
          paddingHorizontal: variant.startsWith('link') ? 2 : 20,
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 9,
          backgroundColor: hover && !disabled ? s.hover : s.bg,
          borderWidth: s.border ? 1.5 : 0,
          borderColor: s.border,
          outlineStyle: focus ? 'solid' : undefined,
          outlineWidth: focus ? 3 : undefined,
          outlineColor: focus ? (variant === 'gold' || variant === 'onDark' || variant === 'linkOnDark' ? tone.gold : tone.brass) : undefined,
          outlineOffset: focus ? 2 : undefined,
          transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] }) }],
        } as ViewStyle}
      >
        {icon && <Icon name={icon} size={18} color={s.fg} />}
        <Txt
          style={{
            color: s.fg,
            fontSize: variant === 'linkOnDark' ? 15 : 16,
            lineHeight: variant === 'linkOnDark' ? 21 : undefined,
            fontWeight: variant === 'linkOnDark' ? '500' : '700',
            textDecorationLine: variant.startsWith('link') && hover ? 'underline' : 'none',
            flexShrink: 1,
          }}
        >
          {children}
        </Txt>
        {arrow && (
          <Animated.View
            style={{
              transform: [{ translateX: h.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) }],
            }}
          >
            <Icon name="arrow" size={16} color={s.fg} />
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
}

/**
 * A crop of the bundled city basemap (river and main roads), the catalogue's
 * places as dots, and optionally one highlighted place or a drawn route.
 */
export function MiniMap({
  center,
  span,
  aspect,
  highlight,
  route,
  stops,
  draw = 1,
}: {
  center: number[];
  span: number;
  aspect: number;
  highlight?: string;
  route?: number[][];
  stops?: number[][];
  draw?: number;
}) {
  const h = span / aspect;
  const x = center[0] - span / 2, y = center[1] - h / 2;
  const u = span / 360; // stroke unit ≈ one screen pixel on a 360 px card
  let visible = route;
  if (route && draw < 1) {
    const n = Math.max(1, Math.floor(draw * (route.length - 1)));
    visible = route.slice(0, n + 1);
  }
  return (
    <Svg width="100%" height="100%" viewBox={[x, y, span, h].join(' ')} preserveAspectRatio="xMidYMid slice">
      <Path d={region.green} fill="#DCE3C8" fillRule="evenodd" />
      <Path d={region.water} fill="#B5D6D2" />
      <Path d={region.roads} fill="none" stroke="#FFFDF4" strokeWidth={4.2 * u} />
      <G>
        {allPoints.map(({ id, p }) =>
          id === highlight ? null : (
            <Circle key={id} cx={p[0]} cy={p[1]} r={3.2 * u} fill="#8B9A8E" />
          ),
        )}
      </G>
      {visible && visible.length > 1 && (
        <>
          <Polyline points={visible.map((q) => q.join(',')).join(' ')} fill="none" stroke="#FFFDF4" strokeWidth={8 * u} strokeLinecap="round" strokeLinejoin="round" />
          <Polyline points={visible.map((q) => q.join(',')).join(' ')} fill="none" stroke={c.green} strokeWidth={4.2 * u} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {stops?.map((q, i) => (
        <G key={i}>
          <Circle cx={q[0]} cy={q[1]} r={9 * u} fill={i === 0 ? tone.night : c.green} stroke="#FFFDF4" strokeWidth={2.4 * u} />
        </G>
      ))}
      {highlight &&
        allPoints
          .filter((a) => a.id === highlight)
          .map(({ p }) => (
            <G key="hl">
              <Circle cx={p[0]} cy={p[1]} r={22 * u} fill={tone.brass} opacity={0.16} />
              <Circle cx={p[0]} cy={p[1]} r={8 * u} fill={tone.brass} stroke="#FFFDF4" strokeWidth={2.6 * u} />
            </G>
          ))}
    </Svg>
  );
}
