import { ru } from './ru';
import React, { useRef } from 'react';
import { useLocale } from '../i18n';
import { Reveal, useReducedMotion } from './motion';
import {
  Animated,
  Platform,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatTime as ft, type Venue } from '../domain';
import { useWalk } from '../state/context';
import { Btn, Card, PageTitle, Rule, T, styles as s } from './atoms';
import { Icon } from './icons';
import { Shell, useWide } from './shell';
import { colors as c } from './tokens';

import { VenuePlate } from './venue-plate';
function VenueCard({ v, focused }: { v: Venue; focused: boolean }) {
  const { w, result } = useWalk(),
    router = useRouter();
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const zoom = useRef(new Animated.Value(1)).current;
  function hover(on: boolean) {
    if (reduced) {
      zoom.setValue(1);
      return;
    }
    Animated.timing(zoom, {
      toValue: on ? 1.025 : 1,
      duration: 160,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }
  const selected = result.stops.some((s) => s.id === v.id),
    past = w.history.some((h) => h.id === v.id);
  return (
    <Card
      style={{
        flexGrow: 1,
        padding: 18,
        gap: 14,
        ...(focused ? { borderColor: c.green, borderWidth: 2 } : {}),
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Карточка ' + v.name)}
        onHoverIn={() => hover(true)}
        onHoverOut={() => hover(false)}
        accessibilityState={{ expanded: focused }}
        onPress={() => router.setParams({ id: focused ? '' : v.id })}
        style={{ overflow: 'hidden', borderRadius: 12 }}
      >
        <Animated.View style={{ transform: [{ scale: reduced ? 1 : zoom }] }}>
          <VenuePlate venue={v} />
        </Animated.View>
      </Pressable>
      <T kind="heading" style={{ fontSize: 27, lineHeight: 32 }}>
        {v.name}
      </T>
      <T>{v.description}</T>
      <View style={s.wrap}>
        <Icon name="time" size={16} />
        <T kind="label">
          {ft(v.opensAt)}–{ft(v.closesAt)}
        </T>
        <T kind="small">· визит {v.duration} мин</T>
      </View>
      <Rule />
      <View style={{ gap: 5 }}>
        <T kind="label" style={{ color: selected || past ? c.green : c.ink }}>
          {!v.available
            ? ru.venues.unavailable
            : past
              ? ru.venues.past
              : selected
                ? ru.venues.selected
                : ru.venues.available}
        </T>
        <T kind="small">{result.reasons[v.id]}</T>
      </View>
      {focused && (
        <Btn
          kind="secondary"
          onPress={() =>
            router.push({
              pathname: '/demo',
              params: { section: 'edit', venue: v.id },
            })
          }
        >
          {ru.venues.edit}
        </Btn>
      )}
    </Card>
  );
}
export function Venues() {
  const { w } = useWalk(),
    { id } = useLocalSearchParams<{ id?: string }>(),
    wide = useWide(),
    router = useRouter();
  const { width } = useWindowDimensions();
  const sorted = [...w.data.venues].sort(
    (a, b) => Number(b.id === id) - Number(a.id === id),
  );
  return (
    <Shell>
      <PageTitle
        title={ru.venues.title}
        sub={ru.venues.intro}
        compact={!wide}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        {sorted.map((v, index) => (
          <Reveal
            whenVisible
            delay={index * 35}
            identity={String(v.id === id)}
            key={v.id}
            style={{
              width: width >= 1190 ? '23%' : wide ? '47%' : '100%',
              flexGrow: 1,
            }}
          >
            <VenueCard v={v} focused={id === v.id} />
          </Reveal>
        ))}
      </View>
      <Btn kind="secondary" icon="venues" onPress={() => router.push('/quarter')} style={{ alignSelf: wide ? 'flex-start' : 'stretch' }}>
        {ru.venues.miniature}
      </Btn>
    </Shell>
  );
}
