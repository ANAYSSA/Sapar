import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../i18n';
import { useWalk } from '../state/context';
import { formatTime } from '../domain';
import { Btn, T } from '../ui/atoms';
import { Shell, Columns } from '../ui/shell';
import { colors } from '../ui/tokens';
import { CityFeature } from './feature';
import { workspaceCopy } from './workspace-copy';

export function Discover() {
  const { language, t } = useLocale(),
    l = workspaceCopy[language],
    router = useRouter();
  const { w, result } = useWalk();
  const visits = [...w.history, ...result.stops];
  return (
    <Shell>
      <CityFeature />
      <Columns
        ratio={1.35}
        left={
          <View style={{ gap: 12, padding: 10 }}>
            <T kind="small">{l.last}</T>
            <T kind="heading">
              {visits.length
                ? visits
                    .map((s) =>
                      t(w.data.venues.find((v) => v.id === s.id)?.name ?? s.id),
                    )
                    .join(' → ')
                : l.noStops}
            </T>
            <T>
              {formatTime(w.params.start)} — {formatTime(result.end)} ·{' '}
              {result.spent} {language === 'en' ? 'min' : 'мин'}
            </T>
            <View style={{ alignItems: 'flex-start' }}>
              <Btn
                kind="secondary"
                icon="route"
                onPress={() => router.push(w.active ? '/walk' : '/route')}
              >
                {w.active ? l.current : l.schedule}
              </Btn>
            </View>
          </View>
        }
        right={
          <View
            style={{
              gap: 11,
              padding: 18,
              borderLeftWidth: 3,
              borderLeftColor: colors.gold,
            }}
          >
            <T kind="heading">{l.lab}</T>
            <T>{l.labText}</T>
            <View style={{ alignItems: 'flex-start' }}>
              <Btn
                kind="quiet"
                icon="data"
                onPress={() => router.push('/demo')}
              >
                {l.labLink}
              </Btn>
            </View>
          </View>
        }
      />
    </Shell>
  );
}
