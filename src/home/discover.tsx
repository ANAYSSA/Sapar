import React, { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../i18n';
import { useWalk } from '../state/context';
import { useRealWalk } from '../city/real-store';
import { catalogById } from '../city/catalog-model';
import { Shell } from '../ui/shell';
import { landingCopy } from './landing/copy';
import { astanaToday } from './landing/data';
import { Footer } from './landing/footer';
import { Hero } from './landing/hero';
import { How } from './landing/how';
import { Lab } from './landing/lab';
import { Rise } from './landing/motion';
import { Action, Txt, tone } from './landing/ui';
import { Venues } from './landing/venues';
import { Walks } from './landing/walks';

/** Shown only while a walk is really in progress, in either mode. */
function Continue() {
  const { language, t } = useLocale();
  const l = landingCopy[language];
  const router = useRouter();
  const { w, result } = useWalk();
  const city = useRealWalk();
  const cityNext =
    city.progress !== null ? city.result.stops[city.progress] : undefined;
  const items: { key: string; label: string; next?: string; go: () => void }[] = [];
  if (w.active)
    items.push({
      key: 'case',
      label: l.continueCase,
      next: result.stops[0] && t(w.data.venues.find((v) => v.id === result.stops[0].id)?.name ?? ''),
      go: () => router.push('/walk'),
    });
  if (city.progress !== null)
    items.push({
      key: 'city',
      label: l.continueCity,
      next: cityNext && catalogById.get(cityNext.id)?.name[language],
      go: () => router.push({ pathname: '/city', params: { mode: 'real' } }),
    });
  if (!items.length) return null;
  return (
    <Rise onScroll={false} delay={500}>
      <View style={{ backgroundColor: tone.mint, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 10, gap: 4 }}>
        <Txt style={{ fontSize: 12.5, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: tone.green, marginTop: 6 }}>
          {l.continueTitle}
        </Txt>
        {items.map((item) => (
          <View key={item.key} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Txt style={{ fontSize: 16, color: tone.ink, flexShrink: 1 }}>
              <Txt style={{ fontWeight: '700' }}>{item.label}</Txt>
              {item.next ? ' · ' + item.next : ''}
            </Txt>
            <Action variant="link" onPress={item.go} label={item.label + ': ' + l.continueOpen}>
              {l.continueOpen}
            </Action>
          </View>
        ))}
      </View>
    </Rise>
  );
}

export function Discover() {
  const { width } = useWindowDimensions();
  const city = useRealWalk(); // also hydrates the city store for venue and walk links
  const date = useMemo(astanaToday, []);
  const wide = width >= 980;
  const space = wide ? 104 : 64;
  return (
    <Shell>
      <View style={{ gap: space }}>
        <View style={{ gap: 16 }}>
          <Hero width={width} />
          <Continue />
        </View>
        <How width={width} />
        <Venues width={width} date={date} />
        <Walks width={width} date={date} busy={city.progress !== null} ready={city.ready} />
        <Lab width={width} />
        <Footer width={width} />
      </View>
    </Shell>
  );
}
