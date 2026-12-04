import { useDemoGuideWalk } from '../guide/provider';
import { LocalizedText as Text } from '../i18n';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { formatTime as time, solve } from '../domain';
import { finishVisit, fromPreset } from '../state/model';
import { Btn, Card, Notice, PageTitle, Rule, T, styles } from './atoms';
import { Columns, Shell, useWide } from './shell';
import { Icon } from './icons';
import { ru } from './ru';
import { colors as c, serif } from './tokens';
import { TicketPanel } from './itinerary';

export function LateDemo() {
  const router = useRouter(),
    wide = useWide();
  // Demo events stay inside this screen. The guest's persisted walk is never modified.
  const [initial] = useState(() => fromPreset('ticket-95'));
  const [walk, setWalk] = useState(initial);
  useDemoGuideWalk(walk);
  const original = useMemo(
    () => solve(initial.data, initial.params),
    [initial],
  );
  const result = useMemo(
    () => solve(walk.data, walk.params, walk.history),
    [walk],
  );
  const cStop = original.stops.find((s) => s.id === 'C')!,
    ticket = walk.data.ticket;
  const delayed = walk.history.length > 0,
    exit = walk.history[0]?.actualExit ?? cStop.end;
  const toTicket = walk.data.travel[cStop.id][ticket.venueId],
    arrival = exit + toTicket;
  function delay() {
    setWalk(finishVisit(initial, cStop.end + 1));
  }
  return (
    <Shell>
      <PageTitle
        title={ru.route.demo}
        sub={`Билет на ${time(ticket.start)}. От выхода из аудиоархива до сеанса — ${toTicket} минут пешком.`}
        compact={!wide}
        action={
          <Btn
            kind="quiet"
            icon="back"
            onPress={() => router.navigate('/route')}
          >
            {ru.demo.backToWalk}
          </Btn>
        }
      />
      <Columns
        ratio={1.12}
        left={
          <>
            <View
              style={{
                backgroundColor: c.canopy,
                borderRadius: 18,
                padding: wide ? 28 : 18,
                gap: 22,
              }}
            >
              <T kind="heading" style={{ color: c.headerInk }}>
                {ru.demo.fromArchive}
              </T>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  justifyContent: 'space-between',
                }}
              >
                <Clock value={time(exit)} caption="C · выход" wide={wide} />
                <View style={{ alignItems: 'center', gap: 4 }}>
                  <Icon name="arrow" size={25} color={c.gold} />
                  <Text style={{ color: c.headerMuted, fontSize: 14 }}>
                    {toTicket} мин
                  </Text>
                </View>
                <Clock
                  value={time(arrival)}
                  caption={ticket.venueId + ' · прибытие'}
                  wide={wide}
                />
              </View>
              {!delayed ? (
                <Btn kind="secondary" icon="time" onPress={delay}>
                  {ru.route.delay}
                </Btn>
              ) : (
                <Notice error>
                  Фактический выход из C в {time(exit)}. Опоздание на{' '}
                  {arrival - ticket.start} мин.
                </Notice>
              )}
            </View>
            <Card>
              <T kind="heading">
                {walk.waived ? 'После отказа от билета' : 'Исходное расписание'}
              </T>
              {(walk.waived ? result.stops : original.stops).map((s, i) => (
                <React.Fragment key={s.id}>
                  {i > 0 && <Rule />}
                  <View
                    style={{
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: 8,
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <T kind="label">
                      {s.id} ·{' '}
                      {walk.data.venues.find((v) => v.id === s.id)?.name}
                    </T>
                    <T style={{ color: c.green, fontWeight: '700' }}>
                      {time(s.start)}–{time(s.end)}
                    </T>
                  </View>
                </React.Fragment>
              ))}
              {delayed && (
                <T kind="small">
                  В истории демо — C, фактический выход {time(exit)}.
                </T>
              )}
            </Card>
          </>
        }
        right={
          <>
            <TicketPanel
              key={delayed ? 'after' : 'before'}
              w={walk}
              result={result}
              save={(next) => setWalk(next)}
            />
            {delayed && (
              <Btn
                kind="secondary"
                icon="guide"
                onPress={() =>
                  router.push({
                    pathname: '/guide',
                    params: { example: 'ticket-late' },
                  })
                }
              >
                {ru.demo.askAboutDelay}
              </Btn>
            )}
            <View style={{ gap: 9, paddingHorizontal: 4 }}>
              <T kind="small">
                Учебный пример с бюджетом {walk.params.budget} мин. Ваша
                прогулка хранится отдельно.
              </T>
              {delayed && (
                <View style={styles.wrap}>
                  <Btn
                    kind="quiet"
                    icon="back"
                    onPress={() => setWalk(initial)}
                  >
                    {ru.demo.repeat}
                  </Btn>
                </View>
              )}
            </View>
          </>
        }
      />
    </Shell>
  );
}
function Clock({
  value,
  caption,
  wide,
}: {
  value: string;
  caption: string;
  wide: boolean;
}) {
  return (
    <View style={{ flexShrink: 1, gap: 3 }}>
      <Text style={{ color: c.headerMuted, fontSize: wide ? 17 : 14 }}>
        {caption}
      </Text>
      <Text
        style={{
          color: c.headerInk,
          fontFamily: serif,
          fontSize: wide ? 52 : 33,
          letterSpacing: -1,
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Text>
    </View>
  );
}
