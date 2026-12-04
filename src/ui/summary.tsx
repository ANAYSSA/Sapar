import { ru } from './ru';
import React from 'react';
import { Text, View } from 'react-native';
import { formatTime } from '../domain';
import type { Walk } from '../state/model';
import type { Result } from '../domain/types';
import { Icon } from './icons';
import { colors as c, serif } from './tokens';
import { T } from './atoms';

export function MetricStrip({ w, r }: { w: Walk; r: Result }) {
  const vals = [
    [
      String(
        w.history.filter(
          (h) =>
            !h.isTicket &&
            w.data.venues.find((v) => v.id === h.id)?.theme ===
              w.params.interest,
        ).length + r.count,
      ),
      w.params.ticket ? ru.route.matches : ru.route.visits,
    ],
    [formatTime(r.end), ru.route.end],
    [String(r.spent) + ' мин', ru.route.spent],
    [String(Math.max(0, r.slack)) + ' мин', ru.route.slack],
  ];
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        paddingVertical: 15,
        gap: 6,
        borderWidth: 1,
        borderColor: c.border,
        borderRadius: 15,
        backgroundColor: c.panel,
      }}
    >
      {vals.map(([v, k]) => (
        <View key={k} style={{ flexGrow: 1, flexBasis: 60, gap: 3 }}>
          <Text
            style={{
              fontFamily: serif,
              color: c.green,
              fontSize: 24,
              fontVariant: ['tabular-nums'],
            }}
          >
            {v}
          </Text>
          <T kind="small">{k}</T>
        </View>
      ))}
    </View>
  );
}
export function Preview({ w, r }: { w: Walk; r: Result }) {
  const all = [...w.history, ...r.stops];
  return (
    <View style={{ gap: 9 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Icon name="route" size={17} />
        <T kind="label">{ru.map.saved}</T>
      </View>
      <Text
        style={{
          fontFamily: serif,
          fontSize: 23,
          lineHeight: 29,
          color: c.ink,
        }}
      >
        {all.length
          ? all
              .map(
                (s) => w.data.venues.find((v) => v.id === s.id)?.name ?? s.id,
              )
              .join(' → ')
          : ru.map.empty}
      </Text>
      <T kind="small">
        {r.ticketIssue?.reason ??
          `${formatTime(w.params.start)}–${formatTime(r.end)}  ·  В запасе ${Math.max(0, r.slack)} мин`}
      </T>
    </View>
  );
}
