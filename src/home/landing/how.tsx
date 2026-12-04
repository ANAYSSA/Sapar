import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../../i18n';
import { serif } from '../../ui/tokens';
import { landingCopy } from './copy';
import { caseExample, formatTime } from './data';
import { Rise } from './motion';
import { Action, SectionHead, Txt, tone } from './ui';

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ backgroundColor: tone.panel, borderWidth: 1, borderColor: tone.rule, borderRadius: 14, padding: 16, gap: 10 }}>
      {children}
    </View>
  );
}
const mono = { fontVariant: ['tabular-nums' as const] };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function How({ width }: { width: number }) {
  const { language, t } = useLocale();
  const l = landingCopy[language];
  const router = useRouter();
  const wide = width >= 980;
  const { plan, venues, on1029, on1031 } = caseExample;
  const name = (id: string) => t(venues.find((v) => v.id === id)?.name ?? id);
  const skipped = venues.filter((v) => !plan.stops.some((s) => s.id === v.id));
  const nextAfter1029 = on1029.stops[0];

  const inputs = (
    <Frame>
      {[
        [t('Время старта'), '10:00'],
        [t('Бюджет, мин'), '60'],
      ].map(([k, v]) => (
        <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: tone.soft, paddingBottom: 8 }}>
          <Txt style={{ color: tone.muted, fontSize: 14 }}>{k}</Txt>
          <Txt style={{ color: tone.ink, fontSize: 17, fontWeight: '700', ...mono }}>{v}</Txt>
        </View>
      ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {['музыка', 'ремёсла', 'история'].map((theme, i) => (
          <View
            key={theme}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 99,
              backgroundColor: i === 0 ? tone.green : 'transparent',
              borderWidth: 1,
              borderColor: i === 0 ? tone.green : tone.border,
            }}
          >
            <Txt style={{ fontSize: 13, color: i === 0 ? '#fff' : tone.muted, fontWeight: i === 0 ? '700' : '500' }}>{cap(t(theme))}</Txt>
          </View>
        ))}
      </View>
    </Frame>
  );

  const check = (
    <Frame>
      {plan.stops.map((s, i) => (
        <View key={s.id} style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ alignItems: 'center', width: 24 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: tone.green, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>{s.id}</Txt>
            </View>
            {i < plan.stops.length - 1 && <View style={{ width: 2, flex: 1, minHeight: 14, backgroundColor: tone.mint }} />}
          </View>
          <View style={{ flex: 1, paddingBottom: 6 }}>
            <Txt style={{ fontSize: 15, color: tone.ink, fontWeight: '600' }}>{name(s.id)}</Txt>
            <Txt style={{ fontSize: 14, color: tone.ink, fontWeight: '600', ...mono }}>
              {formatTime(s.start)}–{formatTime(s.end)}
            </Txt>
            <Txt style={{ fontSize: 13, color: tone.muted, ...mono }}>
              {l.arrival} {formatTime(s.arrival)} · {l.wait} {s.wait} {l.min}
            </Txt>
          </View>
        </View>
      ))}
      {skipped.map((v) => (
        <Txt key={v.id} style={{ fontSize: 13, color: tone.muted, textDecorationLine: 'line-through' }}>
          {v.id} · {t(v.name)} — {l.otherTheme}
        </Txt>
      ))}
    </Frame>
  );

  const replan = (
    <Frame>
      <Txt style={{ fontSize: 14, fontWeight: '700', color: tone.ink }}>{l.exitAt}</Txt>
      {nextAfter1029 && (
        <Txt style={{ fontSize: 14, color: tone.ink, ...mono }}>
          → {nextAfter1029.id} · {formatTime(nextAfter1029.start)}–{formatTime(nextAfter1029.end)} · {l.slack} {on1029.slack} {l.min}
        </Txt>
      )}
      <View style={{ height: 1, backgroundColor: tone.soft }} />
      <Txt style={{ fontSize: 14, fontWeight: '700', color: tone.error }}>{l.overBy}</Txt>
      <Txt style={{ fontSize: 13, color: tone.muted, lineHeight: 19 }}>{t(on1031.reasons.A ?? '')}</Txt>
    </Frame>
  );

  const artifacts = [inputs, check, replan];
  return (
    <View style={{ gap: wide ? 40 : 26 }}>
      <Rise>
        <SectionHead eyebrow={l.howEyebrow} title={l.howTitle} intro={l.howIntro} wide={wide} />
      </Rise>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 28 : 30 }}>
        {l.steps.map((step, i) => (
          <Rise key={step.title} delay={wide ? i * 110 : 0} style={{ flex: wide ? 1 : undefined, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
              <Txt style={{ fontFamily: serif, fontSize: 44, lineHeight: 48, color: tone.brass, ...mono }}>
                {String(i + 1).padStart(2, '0')}
              </Txt>
              <View style={{ flex: 1, height: 1, backgroundColor: tone.rule }} />
            </View>
            <Txt style={{ fontSize: 20, lineHeight: 26, fontWeight: '700', color: tone.ink }}>{step.title}</Txt>
            <Txt style={{ fontSize: 15, lineHeight: 22, color: tone.muted }}>{step.text}</Txt>
            {artifacts[i]}
          </Rise>
        ))}
      </View>
      <Rise style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Action variant="solid" icon="route" onPress={() => router.push({ pathname: '/city', params: { mode: 'case' } })}>
          {l.casePlanner}
        </Action>
        <Action variant="link" icon="play" onPress={() => router.push('/late-demo')}>
          {l.lateDemo}
        </Action>
      </Rise>
    </View>
  );
}
