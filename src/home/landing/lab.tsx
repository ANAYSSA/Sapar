import React from 'react';
import { Animated, Linking, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../../i18n';
import { serif } from '../../ui/tokens';
import { landingCopy } from './copy';
import { lab } from './data';
import { Rise, useEased, useInView } from './motion';
import { Action, Eyebrow, Txt, tone } from './ui';

const repo = 'https://github.com/ANAYSSA/Sapar';

function Bar({ value, total, on, color }: { value: number; total: number; on: boolean; color: string }) {
  const grow = useEased(on, 900);
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(18,44,44,0.10)', overflow: 'hidden' }}>
      <Animated.View
        style={{
          height: 8,
          borderRadius: 4,
          backgroundColor: color,
          width: `${(100 * value) / Math.max(1, total)}%`,
          transformOrigin: 'left',
          transform: [{ scaleX: grow }],
        }}
      />
    </View>
  );
}

export function Lab({ width }: { width: number }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const router = useRouter();
  const wide = width >= 980;
  const [ref, seen] = useInView();
  return (
    <Rise>
      <View
        accessibilityRole="summary"
        style={{
          backgroundColor: tone.sand,
          borderRadius: wide ? 28 : 20,
          borderWidth: 1,
          borderColor: '#DCCFAE',
          padding: wide ? 48 : 22,
          flexDirection: wide ? 'row' : 'column',
          gap: wide ? 56 : 28,
        }}
      >
        <View style={{ flex: wide ? 1 : undefined, gap: 16 }}>
          <Eyebrow>{l.labEyebrow}</Eyebrow>
          <Txt accessibilityRole="header" style={{ fontFamily: serif, fontSize: wide ? 40 : 30, lineHeight: wide ? 46 : 36, color: tone.ink, letterSpacing: -0.8 }}>
            {l.labTitle}
          </Txt>
          <Txt style={{ fontSize: 16, lineHeight: 24, color: '#4A4A3A' }}>{l.labText}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
            <Action variant="solid" icon="data" onPress={() => router.push('/demo')}>
              {l.openLab}
            </Action>
            <Action variant="outline" icon="play" arrow={false} onPress={() => router.push('/late-demo')}>
              {l.lateDemo}
            </Action>
          </View>
          <Action variant="link" onPress={() => Linking.openURL(repo + '/blob/main/docs/EXPERIMENT.md')}>
            {l.report}
          </Action>
        </View>
        <View ref={ref} style={{ flex: wide ? 1.1 : undefined, backgroundColor: tone.ivory, borderRadius: 16, borderWidth: 1, borderColor: '#DCCFAE' }}>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 2, paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E6DCC2' }}>
            <Txt style={{ flex: wide ? 1 : undefined, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: tone.brass }}>
              {lab.scenarios} × 3 = {lab.scenarios * 3}
            </Txt>
            <Txt style={{ fontSize: 12, color: tone.muted }}>{l.reach} / {l.optimal}</Txt>
          </View>
          {lab.modes.map((m, i) => (
            <View key={m.mode} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 18, paddingVertical: 16, borderTopWidth: i ? 1 : 0, borderTopColor: '#EFE6D0' }}>
              <Txt style={{ fontFamily: serif, fontSize: 34, width: 30, color: m.mode === 'C' ? tone.green : tone.brass }}>{m.mode}</Txt>
              <View style={{ flex: 1, gap: 7 }}>
                <Txt style={{ fontSize: 15, fontWeight: '700', color: tone.ink }}>{l.modes[i]}</Txt>
                <Bar value={m.reachabilityCorrect} total={lab.scenarios} on={seen} color={m.mode === 'C' ? tone.green : '#A88A5A'} />
                <Bar value={m.optimal} total={lab.feasible} on={seen} color={m.mode === 'C' ? tone.canopy : '#C9AE7E'} />
              </View>
              <View style={{ alignItems: 'flex-end', minWidth: 64 }}>
                <Txt style={{ fontSize: 15, fontWeight: '700', color: tone.ink, fontVariant: ['tabular-nums'] }}>
                  {m.reachabilityCorrect}/{lab.scenarios}
                </Txt>
                <Txt style={{ fontSize: 15, color: tone.muted, fontVariant: ['tabular-nums'] }}>
                  {m.optimal}/{lab.feasible}
                </Txt>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Rise>
  );
}
