import { LocalizedText as Text } from '../i18n';
import { ru } from './ru';
import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { formatTime, matchesInterest } from '../domain';
import type { Walk } from '../state/model';
import type { Result } from '../domain/types';
import { Icon, type IconName } from './icons';
import { colors as c, serif } from './tokens';
import { T } from './atoms';

export function MetricStrip({ w, r, compact = false }: { w: Walk; r: Result; compact?: boolean }) {
  const { width } = useWindowDimensions(),
    desktop = width >= 840 && !compact;
  const done = w.history.filter(
    (h) =>
      !h.isTicket &&
      matchesInterest(w.params, w.data.venues.find((v) => v.id === h.id)?.theme),
  ).length;
  const values: [string, string, IconName][] = [
    [
      String(done + r.count),
      w.params.ticket ? ru.route.matches : ru.route.visits,
      'venues',
    ],
    [formatTime(r.end), ru.route.end, 'time'],
    [r.spent + ' мин', ru.route.spent, 'walk'],
    [Math.max(0, r.slack) + ' мин', ru.route.slack, 'route'],
  ];
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: c.panel,
        borderWidth: 1,
        borderColor: c.border,
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {values.map(([value, label, icon], i) => (
        <View
          key={label}
          style={{
            flexGrow: 1,
            flexBasis: desktop ? 0 : '48%',
            minWidth: 0,
            backgroundColor: i === 0 ? c.green : c.panel,
            paddingHorizontal: desktop ? 25 : 13,
            paddingVertical: desktop ? 14 : 9,
            borderLeftWidth: desktop && i > 0 ? 1 : 0,
            borderLeftColor: c.border,
            gap: 2,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <Icon name={icon} size={16} color={i === 0 ? '#D5E7D7' : c.brass} />
            <Text
              style={{
                color: i === 0 ? c.headerInk : c.muted,
                fontSize: desktop ? 16 : 13,
                fontWeight: '600',
              }}
            >
              {label}
            </Text>
          </View>
          <Text
            style={{
              fontFamily: serif,
              fontSize: desktop ? 39 : 25,
              lineHeight: desktop ? 44 : 29,
              color: i === 0 ? c.headerInk : c.ink,
              fontVariant: ['tabular-nums'],
            }}
          >
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}
export function Preview({ w, r }: { w: Walk; r: Result }) {
  const all = [...w.history, ...r.stops],
    wide = useWindowDimensions().width >= 840;
  return (
    <View
      style={{
        borderLeftWidth: 4,
        borderLeftColor: c.gold,
        paddingLeft: wide ? 18 : 12,
        paddingVertical: 2,
        gap: 8,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Icon name="route" size={18} />
        <T kind="label">{ru.map.saved}</T>
        <T kind="small">
          {r.ticketIssue?.reason ??
            `${formatTime(w.params.start)}–${formatTime(r.end)} · запас ${Math.max(0, r.slack)} мин`}
        </T>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: wide ? 13 : 8,
        }}
      >
        {all.length ? (
          all.map((s, i) => (
            <React.Fragment key={s.id}>
              {i > 0 && <Icon name="arrow" size={19} color={c.brass} />}
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: c.green,
                    borderRadius: 7,
                    paddingHorizontal: 7,
                    paddingVertical: 2,
                  }}
                >
                  <Text style={{ fontWeight: '700', color: c.green }}>
                    {s.id}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: serif,
                    fontSize: wide ? 25 : 19,
                    color: c.ink,
                  }}
                >
                  {w.data.venues.find((v) => v.id === s.id)?.name ?? s.id}
                </Text>
              </View>
            </React.Fragment>
          ))
        ) : (
          <T>{ru.map.empty}</T>
        )}
      </View>
    </View>
  );
}
