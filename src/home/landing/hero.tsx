import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../../i18n';
import { serif } from '../../ui/tokens';
import { landingCopy } from './copy';
import { caseExample, facts, formatTime } from './data';
import { Rise, useCalmMotion } from './motion';
import { Action, Eyebrow, Txt, tone } from './ui';

function Photo({ tall }: { tall: number | undefined }) {
  const reduced = useCalmMotion();
  const drift = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (reduced) return drift.setValue(1);
    // One slow settle, never looping.
    Animated.timing(drift, {
      toValue: 1,
      duration: 1800,
      easing: Easing.bezier(0.16, 0.8, 0.2, 1),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [drift, reduced]);
  return (
    <View style={{ flex: tall ? undefined : 1, height: tall, overflow: 'hidden', backgroundColor: '#5E7466' }}>
      {!failed && (
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: drift.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
            transform: [{ scale: drift.interpolate({ inputRange: [0, 1], outputRange: [1.09, 1] }) }],
          }}
        >
          <Image
            source={require('../../../assets/city/akorda-axis.jpg')}
            resizeMode="cover"
            onError={() => setFailed(true)}
            style={{ width: '100%', height: '100%' }}
            accessibilityIgnoresInvertColors
          />
        </Animated.View>
      )}
    </View>
  );
}

function Stub() {
  const { language, t } = useLocale();
  const l = landingCopy[language];
  const { plan, venues } = caseExample;
  return (
    <View
      style={{
        backgroundColor: tone.ivory,
        borderRadius: 16,
        padding: 18,
        gap: 10,
        width: 300,
        maxWidth: '100%',
        boxShadow: '0px 12px 32px rgba(8,30,27,0.28)',
      }}
    >
      <View style={{ gap: 2 }}>
        <Txt style={{ fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: tone.brass }}>
          {l.stub}
        </Txt>
        <Txt style={{ fontSize: 12.5, color: tone.muted, fontVariant: ['tabular-nums'] }}>{l.stubLabel}</Txt>
      </View>
      {plan.stops.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: tone.green, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{s.id}</Txt>
          </View>
          <Txt style={{ flex: 1, fontSize: 15, color: tone.ink }} numberOfLines={1}>
            {t(venues.find((v) => v.id === s.id)?.name ?? s.id)}
          </Txt>
          <Txt style={{ fontSize: 14, color: tone.ink, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
            {formatTime(s.start)}–{formatTime(s.end)}
          </Txt>
        </View>
      ))}
      <View style={{ height: 1, backgroundColor: tone.rule }} />
      <Txt style={{ fontSize: 13.5, color: tone.muted, fontVariant: ['tabular-nums'] }}>
        10:00 → {formatTime(plan.end)} · {l.stubSlack} {plan.slack} {l.min}
      </Txt>
    </View>
  );
}

export function Hero({ width }: { width: number }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const router = useRouter();
  const wide = width >= 980;
  const phone = width < 600;
  const size = wide ? Math.min(84, Math.max(60, width * 0.052)) : phone ? 42 : 56;
  const go = (mode: 'case' | 'real') => router.push({ pathname: '/city', params: { mode } });
  const numbers: [number, string][] = [
    [facts.places, l.facts[0]],
    [facts.verified, l.facts[1]],
    [facts.interests, l.facts[2]],
  ];
  const text = (
    <View
      style={{
        width: wide ? '52%' : '100%',
        paddingHorizontal: wide ? 56 : phone ? 22 : 36,
        paddingTop: wide ? 52 : 28,
        paddingBottom: wide ? 44 : 30,
        justifyContent: 'space-between',
        gap: wide ? 34 : 24,
      }}
    >
      <Rise onScroll={false} distance={10}>
        <Eyebrow dark>{l.eyebrow}</Eyebrow>
      </Rise>
      <View style={{ gap: wide ? 22 : 16 }}>
        <Rise onScroll={false} delay={90} distance={22} duration={720}>
          <Txt
            accessibilityRole="header"
            style={{
              fontFamily: serif,
              fontSize: size,
              lineHeight: size * 1.02,
              letterSpacing: -size * 0.028,
              color: tone.ivory,
            }}
          >
            {l.title}
          </Txt>
        </Rise>
        <Rise onScroll={false} delay={200}>
          <Txt style={{ fontSize: wide ? 18.5 : 16, lineHeight: wide ? 28 : 24, color: tone.mutedOnDark, maxWidth: 520 }}>
            {l.intro}
          </Txt>
        </Rise>
        <Rise onScroll={false} delay={300} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <Action variant="gold" icon="route" onPress={() => go('case')}>
              {l.primary}
            </Action>
            <Action variant="onDark" icon="pin" onPress={() => go('real')}>
              {l.secondary}
            </Action>
          </View>
          <Txt style={{ fontSize: 13.5, color: tone.mutedOnDark }}>{l.primaryNote}</Txt>
        </Rise>
      </View>
      <Rise onScroll={false} delay={420}>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(251,248,239,0.18)', paddingTop: 18 }}>
          {numbers.map(([n, label], i) => (
            <View
              key={label}
              style={{
                flex: 1,
                gap: 2,
                paddingLeft: i ? 16 : 0,
                borderLeftWidth: i ? 1 : 0,
                borderLeftColor: 'rgba(251,248,239,0.18)',
              }}
            >
              <Txt style={{ fontFamily: serif, fontSize: wide ? 38 : 30, color: tone.gold, fontVariant: ['tabular-nums'] }}>
                {n}
              </Txt>
              <Txt style={{ fontSize: 13, lineHeight: 17, color: tone.mutedOnDark }}>{label}</Txt>
            </View>
          ))}
        </View>
      </Rise>
    </View>
  );
  const caption = (
    <View style={{ position: 'absolute', top: 16, right: 16, backgroundColor: 'rgba(14,48,45,0.84)', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10, maxWidth: '80%' }}>
      <Txt style={{ color: tone.ivory, fontSize: 12.5, fontWeight: '600' }}>{l.photo}</Txt>
      <Txt style={{ color: tone.mutedOnDark, fontSize: 11 }}>{l.credit}</Txt>
    </View>
  );
  if (!wide)
    return (
      <View style={{ backgroundColor: tone.night, borderRadius: 20, overflow: 'hidden' }}>
        <View>
          <Photo tall={phone ? 300 : 380} />
          {caption}
        </View>
        {text}
      </View>
    );
  return (
    <View style={{ flexDirection: 'row', backgroundColor: tone.night, borderRadius: 28, minHeight: 640 }}>
      {text}
      <View style={{ flex: 1 }}>
        {/* Clip only the photograph, so the worked example can overlap the seam. */}
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderTopRightRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' }}>
          <Photo tall={undefined} />
          {caption}
        </View>
        <Rise onScroll={false} delay={650} distance={26} style={{ position: 'absolute', left: -56, bottom: 44 }}>
          <Stub />
        </Rise>
      </View>
    </View>
  );
}
