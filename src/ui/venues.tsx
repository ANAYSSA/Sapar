import { ru } from './ru';
import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatTime as ft, type Venue } from '../domain';
import { useWalk } from '../state/context';
import { Btn, Card, PageTitle, Rule, T, styles as s } from './atoms';
import { Icon, themeIcon } from './icons';
import { Shell, useWide } from './shell';
import { colors as c, serif } from './tokens';

const surfaces: Record<string, [string, string]> = {
  музыка: ['#DDECE1', '#155C51'],
  ремёсла: ['#F3E2C1', '#774A21'],
  история: ['#E6E2EC', '#56495F'],
};
function VenueCard({ v, focused }: { v: Venue; focused: boolean }) {
  const { w, result } = useWalk(),
    router = useRouter(),
    [bg, fg] = surfaces[v.theme] ?? [c.soft, c.green];
  const selected = result.stops.some((s) => s.id === v.id),
    past = w.history.some((h) => h.id === v.id);
  return (
    <Card style={focused ? { borderColor: c.green, borderWidth: 2 } : {}}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            backgroundColor: bg,
            width: 57,
            height: 57,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 32, fontFamily: serif, color: fg }}>
            {v.id}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <T kind="heading" style={{ fontSize: 25, lineHeight: 30 }}>
            {v.name}
          </T>
          <View style={s.row}>
            <Icon name={themeIcon(v.theme)} size={14} color={fg} />
            <T kind="small">{v.theme}</T>
          </View>
        </View>
      </View>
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
    wide = useWide();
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
        {sorted.map((v) => (
          <View
            key={v.id}
            style={{ width: wide ? '48%' : '100%', flexGrow: 1 }}
          >
            <VenueCard v={v} focused={id === v.id} />
          </View>
        ))}
      </View>
    </Shell>
  );
}
