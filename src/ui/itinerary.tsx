import { Reveal } from './motion';
import { JourneyTools } from '../home/journey-tools';
import { LocalizedText as Text, useLocale } from '../i18n';
import { matchesInterest, selectedThemes } from '../domain/interests';
import { ru } from './ru';
import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { formatTime as ft, parseTime, solve } from '../domain';
import type { HistoryEntry, Stop, Result } from '../domain';
import { useWalk } from '../state/context';
import { changes, finishVisit, withoutTicket, type Walk } from '../state/model';
import {
  Btn,
  Card,
  Field,
  Notice,
  PageTitle,
  Rule,
  T,
  styles as s,
} from './atoms';
import { Atlas } from './atlas';
import { Icon } from './icons';
import { Columns, Shell, useWide } from './shell';
import { MetricStrip } from './summary';
import { colors as c, serif } from './tokens';

export function Timeline({
  stops,
  origin,
}: {
  stops: (Stop | HistoryEntry)[];
  origin: string;
}) {
  const { t } = useLocale();
  const { w } = useWalk(),
    router = useRouter();
  return (
    <View style={{ gap: 4 }}>
      {stops.map((stop, i) => {
        const past = 'actualExit' in stop;
        const name = w.data.venues.find((v) => v.id === stop.id)?.name;
        return (
          <Reveal key={stop.id} identity={stop.id + (past ? stop.actualExit : stop.end)} delay={Math.min(i, 4) * 38} style={{ flexDirection: 'row', gap: 13 }}>
            <View style={{ width: 34, alignItems: 'center' }}>
              <View
                style={{ width: 2, height: 28, backgroundColor: c.border }}
              />
              <View
                style={{
                  width: 34,
                  height: 34,
                  backgroundColor: past ? c.mint : c.green,
                  borderRadius: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ fontWeight: '700', color: past ? c.green : c.panel }}
                >
                  {stop.id}
                </Text>
              </View>
              {i < stops.length - 1 && (
                <View
                  style={{ width: 2, flex: 1, backgroundColor: c.border }}
                />
              )}
            </View>
            <View style={{ flex: 1, gap: 4, paddingBottom: 11 }}>
              <View style={s.row}>
                <Icon name="walk" size={14} color={c.muted} />
                <T kind="small">
                  {i ? stops[i - 1].id : origin} → {stop.id} · {stop.travel} мин
                  пешком
                </T>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(`Карточка ${name}`)}
                onPress={() =>
                  router.push({ pathname: '/venues', params: { id: stop.id } })
                }
                style={{
                  minHeight: 44,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Text
                  style={{
                    fontFamily: serif,
                    fontSize: 27,
                    color: c.ink,
                    flexShrink: 1,
                  }}
                >
                  {name}
                </Text>
                <Icon name="chevron" size={14} />
              </Pressable>
              <T style={{ fontWeight: '700', color: c.green }}>
                {ft(stop.start)}–{ft(stop.end)}
                {stop.isTicket ? ' · сеанс по билету' : ' · визит'}
              </T>
              <T kind="small">
                Прибытие {ft(stop.arrival)} · ожидание {stop.wait} мин
              </T>
              {past && (
                <T kind="label" style={{ color: c.green }}>
                  ✓ Фактический выход {ft(stop.actualExit)}
                </T>
              )}
            </View>
          </Reveal>
        );
      })}
    </View>
  );
}
function Ticket() {
  const { w, result, save } = useWalk();
  return <TicketPanel w={w} result={result} save={save} compact />;
}
export function TicketPanel({
  w,
  result,
  save,
  compact = false,
}: {
  w: Walk;
  compact?: boolean;
  result: Result;
  save: (next: Walk, notice?: string) => void;
}) {
  const [confirm, setConfirm] = useState(false),
    [kept, setKept] = useState(false);
  if (!w.params.ticket && !w.waived) return null;
  const archived = w.history.find((h) => h.isTicket),
    planned = result.stops.find((s) => s.isTicket);
  const arrival =
    archived?.arrival ?? planned?.arrival ?? result.ticketIssue?.arrival;
  if (compact && planned && !result.ticketIssue) {
    return (
      <View
        style={{
          backgroundColor: '#F7E9CF',
          borderWidth: 1,
          borderColor: '#D8C39B',
          borderLeftWidth: 4,
          borderLeftColor: c.brass,
          borderRadius: 15,
          paddingHorizontal: 18,
          paddingVertical: 14,
          gap: 6,
        }}
      >
        <View style={[s.wrap, { justifyContent: 'space-between' }]}>
          <View style={s.row}>
            <Icon name="ticket" color={c.brass} />
            <T kind="label">{ru.ticket.title}</T>
          </View>
          <Text
            style={{
              fontSize: 24,
              lineHeight: 29,
              fontFamily: serif,
              color: c.ink,
            }}
          >
            {ft(planned.start)}–{ft(planned.end)}
          </Text>
        </View>
        <T>
          {planned.id} · {w.data.venues.find((v) => v.id === planned.id)?.name}
        </T>
        <T kind="small">
          ✓ Плановое прибытие в {ft(planned.arrival)}. Время сеанса учтено.
        </T>
      </View>
    );
  }
  return (
    <Card
      style={{
        backgroundColor: result.ticketIssue ? c.errorBg : '#F7E9CF',
        borderColor: result.ticketIssue ? '#D5AAA0' : '#D8C39B',
        borderLeftWidth: 4,
        borderLeftColor: result.ticketIssue ? c.error : c.brass,
      }}
    >
      <View style={s.row}>
        <Icon name="ticket" color={c.brass} />
        <T kind="heading" style={{ fontSize: 25 }}>
          {ru.ticket.title}
        </T>
      </View>
      <View style={{ gap: 4 }}>
        <T kind="label">
          {w.data.ticket.venueId} ·{' '}
          {w.data.venues.find((v) => v.id === w.data.ticket.venueId)?.name}
        </T>
        <Text style={{ fontFamily: serif, fontSize: 31, color: c.ink }}>
          {ft(archived?.start ?? w.data.ticket.start)}–
          {ft(archived?.end ?? w.data.ticket.end)}
        </Text>
        <T>
          {w.waived
            ? ru.ticket.waived
            : archived
              ? ru.ticket.completed
              : result.ticketIssue
                ? ru.ticket.missed
                : ru.ticket.included}
        </T>
        {arrival !== undefined && (
          <T kind="small">
            {archived
              ? 'Прибытие'
              : planned
                ? 'Плановое прибытие'
                : 'Самое раннее прибытие'}{' '}
            в {ft(arrival)}
          </T>
        )}
      </View>
      {result.ticketIssue && (
        <>
          <Notice error>{result.ticketIssue.reason}</Notice>
          {confirm ? (
            <View style={{ gap: 9 }}>
              <T kind="label">{ru.ticket.question}</T>
              <Btn
                onPress={() => {
                  save(withoutTicket(w), ru.ticket.consent);
                  setConfirm(false);
                }}
                icon="check"
              >
                {ru.ticket.confirm}
              </Btn>
              <Btn
                kind="quiet"
                onPress={() => {
                  setConfirm(false);
                  setKept(true);
                }}
              >
                {ru.ticket.keep}
              </Btn>
            </View>
          ) : (
            <>
              <Btn
                kind="secondary"
                onPress={() => {
                  setKept(false);
                  setConfirm(true);
                }}
              >
                {ru.ticket.continue}
              </Btn>
              {kept && <T kind="small">{ru.ticket.kept}</T>}
            </>
          )}
        </>
      )}
    </Card>
  );
}
// The brief asks for the concrete constraint of every venue left out, next to the
// schedule, not behind a link.
function Excluded() {
  const { w, result } = useWalk();
  const out = w.data.venues.filter(
    (v) => !result.stops.some((s) => s.id === v.id) && !w.history.some((h) => h.id === v.id),
  );
  if (!out.length || result.ticketIssue) return null;
  return (
    <View style={{ gap: 6 }}>
      <Rule />
      <T kind="label">{ru.route.excluded}</T>
      {out.map((v) => (
        <View key={v.id} style={{ flexDirection: 'row', gap: 8 }}>
          <T kind="label">{v.id}</T>
          <View style={{ flex: 1 }}>
            <T kind="small">{result.reasons[v.id]}</T>
          </View>
        </View>
      ))}
    </View>
  );
}
function NoStops() {
  const { w, result } = useWalk(),
    router = useRouter();
  const remaining = w.data.venues.filter(
    (v) =>
      matchesInterest(w.params, v.theme) && !w.history.some((h) => h.id === v.id),
  );
  return (
    <View style={{ gap: 8 }}>
      <T kind="label">
        {w.history.length ? ru.route.noNext : ru.route.noStops}
      </T>
      {result.ticketIssue ? (
        <T>{result.ticketIssue.reason}</T>
      ) : remaining.length ? (
        remaining.map((v) => <T key={v.id}>{result.reasons[v.id]}</T>)
      ) : (
        <T>
          {w.history.length ? ru.route.emptyHistory : ru.route.emptyInterest}
        </T>
      )}
      {!result.ticketIssue && (
        <Btn
          kind="secondary"
          onPress={() => router.navigate(w.active ? '/demo' : { pathname:'/city', params:{mode:'case',view:'plan'} })}
        >
          {w.active ? ru.route.changeConditions : ru.route.changeParams}
        </Btn>
      )}
    </View>
  );
}
function VisitAction() {
  const { w, result, save } = useWalk(),
    next = result.stops[0];
  const [raw, setRaw] = useState(''),
    [error, setError] = useState('');
  useEffect(() => {
    setRaw(next ? ft(next.end) : '');
    setError('');
  }, [next?.id, next?.end, w.history.length]);
  if (!next) return null;
  const venue = w.data.venues.find((v) => v.id === next.id);
  function commit() {
    try {
      let exit;
      try {
        exit = parseTime(raw);
      } catch {
        throw Error('Фактический выход — введите время в формате ЧЧ:ММ.');
      }
      const nextWalk = finishVisit(w, exit),
        after = solve(nextWalk.data, nextWalk.params, nextWalk.history);
      const compare = { ...result, stops: result.stops.slice(1) };
      save(
        nextWalk,
        `${next.id} завершена в ${ft(exit)}. ${changes(compare, after)}`,
      );
      setError('');
      Keyboard.dismiss();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <Card>
      <T kind="heading">{ru.route.record}</T>
      <T>
        {next.id} · {venue?.name}. Плановый выход в {ft(next.end)}.
      </T>
      <Field
        title={ru.route.actualExit}
        value={raw}
        onChangeText={setRaw}
        placeholder={ft(next.end)}
        keyboardType="numbers-and-punctuation"
        onSubmitEditing={commit}
      />
      {!!error && <Notice error>{error} Сохранён предыдущий расчёт.</Notice>}
      <Btn icon="check" onPress={commit}>
        {ru.route.finish}
      </Btn>
    </Card>
  );
}
export function Itinerary({ walking = false }: { walking?: boolean }) {
  const { w, result, save, notice, draftError } = useWalk(),
    router = useRouter(),
    wide = useWide();
  const last = w.history[w.history.length - 1],
    hasNext = result.stops.length > 0,
    from = last?.id ?? 'S',
    now = last?.actualExit ?? w.params.start,
    deadline = w.params.start + w.params.budget;
  const ticket = <Ticket />;
  function go() {
    if (!w.active) save({ ...w, active: true });
    router.navigate('/walk');
  }
  const title = walking ? ru.route.walk : ru.route.title;
  return (
    <Shell>
      <PageTitle
        title={title}
        sub={
          walking
            ? `Позиция ${from}, ${ft(now)}. До исходного лимита ${ft(deadline)} осталось ${Math.max(0, deadline - now)} мин.`
            : `Старт в ${ft(w.params.start)} · ${w.params.budget} мин · ${selectedThemes(w.params).join(', ')}`
        }
        compact={!wide}
        action={
          <View style={s.wrap}>
            {wide && !walking && (hasNext || w.active) && (
              <Btn onPress={go} icon="walk">
                {w.active ? ru.route.open : ru.route.start}
              </Btn>
            )}
            <Btn
              kind="secondary"
              icon="guide"
              onPress={() => router.push('/guide')}
            >
              {ru.route.guide}
            </Btn>
            {wide && (
              <Btn
                kind="quiet"
                icon="play"
                onPress={() => router.push('/late-demo')}
              >
                {ru.route.demo}
              </Btn>
            )}
          </View>
        }
      />
      {!!draftError && (
        <Notice error>
          {draftError} {ru.plan.previous}
        </Notice>
      )}
      {!!notice && <Notice>{notice}</Notice>}
      <MetricStrip w={w} r={result} />
      <Columns
        ratio={1.06}
        left={
          <>
            {walking && w.history.length > 0 && (
              <Card>
                <T kind="heading">{ru.route.history}</T>
                <Timeline stops={w.history} origin="S" />
              </Card>
            )}
            <Card>
              <T kind="heading">
                {walking ? ru.route.next : ru.route.itinerary}
              </T>
              {!walking && w.history.length > 0 && (
                <>
                  <Timeline stops={w.history} origin="S" />
                  <Rule />
                </>
              )}
              {hasNext ? (
                <>
                  <Timeline stops={result.stops} origin={from} />
                  <Excluded />
                </>
              ) : (
                <NoStops />
              )}
              {!wide && !walking && (hasNext || w.active) && (
                <Btn icon="walk" onPress={go}>
                  {w.active ? ru.route.open : ru.route.start}
                </Btn>
              )}
              {walking && hasNext && !w.active && (
                <Btn icon="walk" onPress={go}>
                  {ru.route.start}
                </Btn>
              )}
            </Card>
            {walking && w.active && hasNext && <VisitAction />}
          </>
        }
        right={
          <>
            {ticket}
            <Atlas data={w.data} result={result} history={w.history} />
            <Card>
              <JourneyTools w={w} r={result}/><Rule />
              <T kind="heading" style={{ fontSize: 24 }}>
                {ru.route.conditions}
              </T>
              <T>
                Лимит прогулки {ft(deadline)}. Ожидание в оставшемся расписании
                — {result.waiting} мин.
              </T>
              <Btn kind="secondary" onPress={() => router.navigate('/venues')}>
                {ru.route.why}
              </Btn>
              {!wide && (
                <Btn
                  kind="quiet"
                  icon="play"
                  onPress={() => router.push('/late-demo')}
                >
                  {ru.route.demo}
                </Btn>
              )}
              <Btn kind="quiet" onPress={() => router.navigate('/demo')}>
                {ru.route.edit}
              </Btn>
            </Card>
          </>
        }
      />
    </Shell>
  );
}
