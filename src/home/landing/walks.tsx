import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../../i18n';
import { realCopy } from '../../city/real-copy';
import { applyReal } from '../../city/real-store';
import { serif } from '../../ui/tokens';
import { landingCopy } from './copy';
import { catalogById, exampleWalks, formatTime, longDate, point, routeLine, type ExampleWalk } from './data';
import { Rise, useDraw, useInView } from './motion';
import { Action, MiniMap, SectionHead, Txt, tone } from './ui';

function fit(points: number[][], aspect: number) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(560, (r - l) * 1.35, (b - t) * 1.35 * aspect);
  return { center: [(l + r) / 2, (t + b) / 2], span };
}

function WalkCard({ walk, width, busy, ready }: { walk: ExampleWalk; width: number; busy: boolean; ready: boolean }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const { tag } = realCopy(language);
  const router = useRouter();
  const [ref, seen] = useInView();
  const draw = useDraw(seen);
  const [failed, setFailed] = useState(false);
  const { input, plan, meters, index } = walk;
  const origin = catalogById.get(input.origin.id!)!;
  const mapHeight = 190;
  const geometry = useMemo(() => {
    const route = [origin.id, ...plan.stops.map((s) => s.id)];
    const line = routeLine(route);
    const stops = route.map((id) => point(catalogById.get(id)!));
    return { line, stops, ...fit([...line, ...stops], width / mapHeight) };
  }, [origin.id, plan, width]);
  const copy = l.walks[index];
  const load = () => {
    try {
      applyReal(input);
      router.push({ pathname: '/city', params: { mode: 'real' } });
    } catch {
      setFailed(true);
    }
  };
  return (
    <View
      ref={ref}
      style={{ width, flex: 1, backgroundColor: tone.panel, borderRadius: 20, borderWidth: 1, borderColor: tone.rule, overflow: 'hidden' }}
    >
      <View style={{ height: mapHeight, backgroundColor: '#EAE6D6' }}>
        <MiniMap center={geometry.center} span={geometry.span} aspect={width / mapHeight} route={geometry.line} stops={geometry.stops.slice(0, Math.max(1, Math.ceil(draw * geometry.stops.length)))} draw={draw} />
        <View style={{ position: 'absolute', left: 14, bottom: 12, backgroundColor: tone.night, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 5 }}>
          <Txt style={{ color: tone.ivory, fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            {(meters / 1000).toFixed(1).replace('.', language === 'en' ? '.' : ',')} {l.km} {l.walking}
          </Txt>
        </View>
      </View>
      <View style={{ padding: 20, gap: 12, flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
          <Txt style={{ fontFamily: serif, fontSize: 30, color: tone.brass }}>{String(index + 1).padStart(2, '0')}</Txt>
          <Txt style={{ fontFamily: serif, fontSize: 24, lineHeight: 29, color: tone.ink, flex: 1 }}>{copy.title}</Txt>
        </View>
        <Txt style={{ fontSize: 14.5, lineHeight: 21, color: tone.muted }}>{copy.text}</Txt>
        <Txt style={{ fontSize: 13, color: tone.muted, fontVariant: ['tabular-nums'] }}>
          {formatTime(input.start)} · {input.budget} {l.min} · {input.tags.map(tag).join(', ')}
        </Txt>
        <View style={{ gap: 0 }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tone.night, marginHorizontal: 4 }} />
            <Txt style={{ fontSize: 14, color: tone.muted, flex: 1 }} numberOfLines={1}>
              {l.from} · {origin.name[language]}
            </Txt>
          </View>
          {plan.stops.map((s, i) => (
            <View key={s.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderTopColor: tone.soft }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: tone.green, alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{i + 1}</Txt>
              </View>
              <Txt style={{ fontSize: 14.5, color: tone.ink, flex: 1 }} numberOfLines={1}>
                {catalogById.get(s.id)!.name[language]}
              </Txt>
              <Txt style={{ fontSize: 13.5, color: tone.ink, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                {formatTime(s.start)}–{formatTime(s.end)}
              </Txt>
            </View>
          ))}
          {!plan.stops.length && <Txt style={{ fontSize: 14, color: tone.muted, paddingVertical: 6 }}>{l.noWalk}</Txt>}
        </View>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Txt style={{ fontSize: 13.5, color: tone.muted, fontVariant: ['tabular-nums'] }}>
            {l.finish} {formatTime(plan.end)} · {l.slack} {plan.slack} {l.min}
          </Txt>
          <Action
            variant="link"
            onPress={load}
            disabled={!ready || busy || !plan.stops.length}
            label={copy.title + ': ' + l.openWalk}
          >
            {l.openWalk}
          </Action>
        </View>
        {(busy || failed) && <Txt style={{ fontSize: 12.5, color: tone.brass }}>{l.walkBusy}</Txt>}
      </View>
    </View>
  );
}

export function Walks({ width, date, busy, ready }: { width: number; date: string; busy: boolean; ready: boolean }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const [inner, setInner] = useState(0);
  const wide = width >= 980;
  const walks = useMemo(() => exampleWalks(date).filter((w) => w.plan.stops.length > 0), [date]);
  const cols = inner >= 1000 ? 3 : inner >= 660 ? 2 : 1;
  const gap = 20;
  const cardWidth = Math.floor((inner - gap * (cols - 1)) / cols);
  if (!walks.length) return null;
  return (
    <View style={{ gap: wide ? 32 : 22 }}>
      <Rise>
        <SectionHead
          eyebrow={l.walksEyebrow + ' · ' + longDate(date, language)}
          title={l.walksTitle}
          intro={l.walksIntro}
          wide={wide}
        />
      </Rise>
      <View onLayout={(e) => setInner(Math.round(e.nativeEvent.layout.width))} style={{ flexDirection: 'row', flexWrap: 'wrap', gap, alignItems: 'stretch' }}>
        {inner > 0 &&
          walks.map((walk, i) => (
            <Rise key={walk.index} delay={(i % cols) * 110} style={{ display: 'flex' }}>
              <WalkCard walk={walk} width={cardWidth} busy={busy} ready={ready} />
            </Rise>
          ))}
      </View>
      <Txt style={{ fontSize: 13, color: tone.muted }}>{l.estimate}</Txt>
    </View>
  );
}
