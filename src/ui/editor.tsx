import { useLocale } from '../i18n';
import { workspaceCopy } from '../home/workspace-copy';
import { ru } from './ru';
import React, { useLayoutEffect, useState } from 'react';
import { Keyboard, Switch, View } from 'react-native';
import {
  formatTime as ft,
  parseTime,
  solve,
  validateDataset,
  type Dataset,
} from '../domain';
import { useWalk } from '../state/context';
import { changes } from '../state/model';
import { Btn, Card, Chip, Field, Notice, T, styles as s } from './atoms';
import { colors as c } from './tokens';

function clock(input: string, field: string) {
  try {
    return parseTime(input);
  } catch {
    throw Error(`${field} — введите время в формате ЧЧ:ММ.`);
  }
}
function minutes(input: string, field: string) {
  if (!/^\d+$/.test(input.trim()))
    throw Error(`${field} — введите целое число минут.`);
  return Number(input);
}
export function Editor({
  initialId,
  initialGroup,
}: {
  initialId?: string;
  initialGroup?: 'travel';
}) {
  const { t, language } = useLocale(),
    l = workspaceCopy[language];
  const { w, result, save } = useWalk();
  const [group, setGroup] = useState<string>(
      initialGroup === 'travel' ? ru.demo.travel : ru.nav.venues,
    ),
    [id, setId] = useState(initialId ?? w.data.venues[0].id),
    [from, setFrom] = useState('S'),
    [to, setTo] = useState(w.data.venues[0].id);
  const [opens, setOpens] = useState(''),
    [closes, setCloses] = useState(''),
    [duration, setDuration] = useState(''),
    [available, setAvailable] = useState(true),
    [travelEdit, setTravelEdit] = useState<{from:string;to:string;original:number;value:string}|null>(null),
    [sessionVenue, setSessionVenue] = useState(w.data.ticket.venueId),
    [begin, setBegin] = useState(''),
    [end, setEnd] = useState(''),
    [error, setError] = useState('');
  const v = w.data.venues.find((a) => a.id === id) ?? w.data.venues[0];
  useLayoutEffect(() => {
    setOpens(ft(v.opensAt));
    setCloses(ft(v.closesAt));
    setDuration(String(v.duration));
    setAvailable(v.available);
    setError('');
  }, [v]);
  const originalTravel=w.data.travel[from]?.[to];
  const travel=travelEdit?.from===from && travelEdit?.to===to && travelEdit.original===originalTravel
    ? travelEdit.value : String(originalTravel??'');
  useLayoutEffect(() => {setError('');},[from,to]);
  useLayoutEffect(() => {
    setSessionVenue(w.data.ticket.venueId);
    setBegin(ft(w.data.ticket.start));
    setEnd(ft(w.data.ticket.end));
    setError('');
  }, [w.data.ticket]);
  const ticketDone = w.history.some((h) => h.isTicket);
  const dirty =
    group === ru.nav.venues
      ? opens !== ft(v.opensAt) ||
        closes !== ft(v.closesAt) ||
        duration !== String(v.duration) ||
        available !== v.available
      : group === ru.demo.travel
        ? travel !== String(w.data.travel[from]?.[to] ?? '')
        : sessionVenue !== w.data.ticket.venueId ||
          begin !== ft(w.data.ticket.start) ||
          end !== ft(w.data.ticket.end);
  function apply() {
    try {
      let d: Dataset;
      let summary: string;
      if (group === ru.nav.venues) {
        const edited = {
          ...v,
          opensAt: clock(opens, ru.demo.open),
          closesAt: clock(closes, ru.demo.close),
          duration: minutes(duration, 'Длительность визита'),
          available,
        };
        d = {
          ...w.data,
          venues: w.data.venues.map((a) => (a.id === v.id ? edited : a)),
        };
        summary = `Условия площадки ${v.id} применены.`;
      } else if (group === ru.demo.travel) {
        const m = minutes(travel, 'Длительность перехода');
        d = {
          ...w.data,
          travel: {
            ...w.data.travel,
            [from]: { ...w.data.travel[from], [to]: m },
          },
        };
        summary = `Переход ${from} → ${to} теперь занимает ${m} мин.`;
      } else {
        d = {
          ...w.data,
          ticket: {
            ...w.data.ticket,
            venueId: sessionVenue,
            start: clock(begin, ru.demo.sessionStart),
            end: clock(end, ru.demo.sessionEnd),
          },
        };
        summary = ru.demo.updatedTicket;
      }
      const data = validateDataset(d),
        next = solve(data, w.params, w.history);
      save({ ...w, data }, `${summary} ${changes(result, next)}`);
      setError('');
      Keyboard.dismiss();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const origins = ['S', ...w.data.venues.map((v) => v.id)];
  const chosen = w.data.venues.filter((v) => v.id !== from);
  return (
    <Card>
      <T kind="heading">{ru.demo.editTitle}</T>
      <View style={s.wrap}>
        {[ru.nav.venues, ru.demo.travel, ru.demo.session].map((t) => (
          <Chip
            key={t}
            text={t}
            selected={t === group}
            onPress={() => {
              setGroup(t);
              setError('');
            }}
          />
        ))}
      </View>
      {group === ru.nav.venues ? (
        <>
          <View style={s.wrap}>
            {w.data.venues.map((a) => (
              <Chip
                key={a.id}
                text={a.id}
                label={`Изменить ${a.id}`}
                selected={a.id === v.id}
                onPress={() => setId(a.id)}
              />
            ))}
          </View>
          <T kind="label">{v.name}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Field title={ru.demo.open} value={opens} onChangeText={setOpens} />
            <Field
              title={ru.demo.close}
              value={closes}
              onChangeText={setCloses}
            />
          </View>
          <Field
            title={ru.demo.duration}
            value={duration}
            keyboardType="number-pad"
            onChangeText={setDuration}
          />
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <T>{available ? 'Площадка доступна' : ru.venues.unavailable}</T>
            <Switch
              accessibilityLabel={t(ru.demo.availability)}
              value={available}
              onValueChange={setAvailable}
              trackColor={{ false: '#91A097', true: c.green }}
              thumbColor={c.panel}
            />
          </View>
        </>
      ) : group === ru.demo.travel ? (
        <>
          <T kind="small">{l.caseTag + ' · ' + t(ru.demo.singleDirection)}</T>
          <T kind="label">{ru.demo.from}</T>
          <View style={s.wrap}>
            {origins
              .filter((o) => w.data.venues.some((v) => v.id !== o))
              .map((o) => (
                <Chip
                  key={o}
                  text={o}
                  label={`Откуда ${o}`}
                  selected={o === from}
                  onPress={() => {
                    setFrom(o);
                    if (to === o)
                      setTo(w.data.venues.find((v) => v.id !== o)!.id);
                  }}
                />
              ))}
          </View>
          <T kind="label">{ru.demo.to}</T>
          <View style={s.wrap}>
            {chosen.map((v) => (
              <Chip
                key={v.id}
                text={v.id}
                label={`Куда ${v.id}`}
                selected={v.id === to}
                onPress={() => setTo(v.id)}
              />
            ))}
          </View>
          <Field
            title={`Переход ${from} → ${to}, мин`}
            value={travel}
            keyboardType="number-pad"
            onChangeText={value=>setTravelEdit({from,to,original:originalTravel,value})}
          />
        </>
      ) : (
        <>
          <T kind="label">{l.venue}</T>
          {ticketDone ? (
            <T>{sessionVenue}</T>
          ) : (
            <View style={s.wrap}>
              {w.data.venues.map((v) => (
                <Chip
                  key={v.id}
                  text={v.id}
                  label={l.venue + ' ' + v.id}
                  selected={sessionVenue === v.id}
                  onPress={() => setSessionVenue(v.id)}
                />
              ))}
            </View>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Field
              title={ru.demo.sessionStart}
              value={begin}
              editable={!ticketDone}
              onChangeText={setBegin}
            />
            <Field
              title={ru.demo.sessionEnd}
              value={end}
              editable={!ticketDone}
              onChangeText={setEnd}
            />
          </View>
        </>
      )}
      {!!error && <Notice error>{t(error) + ' ' + l.valid}</Notice>}
      {dirty && !error && <T kind="small">{l.dirty}</T>}
      <Btn icon="check" onPress={apply} disabled={!dirty}>
        {ru.demo.apply}
      </Btn>
    </Card>
  );
}
