import { ru } from './ru';
import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useWalk } from '../state/context';
import { applyParams, changes } from '../state/model';
import { formatTime, parseTime, solve } from '../domain';
import { Atlas } from './atlas';
import {
  Btn,
  Card,
  Chip,
  Field,
  Notice,
  PageTitle,
  Rule,
  T,
  styles as s,
} from './atoms';
import { Icon, themeIcon } from './icons';
import { colors as c, serif } from './tokens';
import { Columns, Shell, useWide } from './shell';
import { Preview } from './summary';

export function Plan() {
  const { w, result, save, draftError, setDraftError, notice } = useWalk(),
    router = useRouter(),
    wide = useWide();
  const [start, setStart] = useState('10:00'),
    [budget, setBudget] = useState('60'),
    [interest, setInterest] = useState('музыка'),
    [ticket, setTicket] = useState(false);
  useEffect(() => {
    setStart(formatTime(w.params.start));
    setBudget(String(w.params.budget));
    setInterest(w.params.interest);
    setTicket(w.params.ticket);
  }, [w]);
  function submit() {
    try {
      let parsedStart;
      try {
        parsedStart = parseTime(start.trim());
      } catch {
        throw Error(ru.plan.invalidStart);
      }
      if (!/^\d+$/.test(budget.trim())) throw Error(ru.plan.invalidBudget);
      const next = applyParams(w, {
          start: parsedStart,
          budget: Number(budget),
          interest,
          ticket,
        }),
        updated = solve(next.data, next.params, next.history);
      const changed =
        parsedStart !== w.params.start ||
        Number(budget) !== w.params.budget ||
        interest !== w.params.interest ||
        ticket !== w.params.ticket;
      const msg =
        changed && !ticket && !w.params.ticket ? changes(result, updated) : '';
      save(next, msg);
      Keyboard.dismiss();
      router.navigate('/route');
    } catch (e) {
      setDraftError((e as Error).message);
    }
  }
  const action = (
    <Btn onPress={submit} icon="route">
      {ru.plan.build}
    </Btn>
  );
  const pending = draftError ? (
    <Notice error>
      {draftError} {ru.plan.pending}
    </Notice>
  ) : null;
  const form = (
    <Card style={{ borderTopWidth: 3, borderTopColor: c.green }}>
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <T kind="heading">{ru.plan.fields}</T>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: c.soft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="data" size={21} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        <Field
          title={ru.plan.start}
          value={start}
          onChangeText={setStart}
          placeholder="10:00"
          editable={!w.active}
          keyboardType="numbers-and-punctuation"
        />
        <Field
          title={ru.plan.budget}
          value={budget}
          keyboardType="number-pad"
          onChangeText={setBudget}
          editable={!w.active}
        />
      </View>
      {!w.active && (
        <View style={s.wrap}>
          {[40, 60, 90, 95].map((v) => (
            <Chip
              key={v}
              text={`${v} мин`}
              selected={String(v) === budget}
              onPress={() => setBudget(String(v))}
            />
          ))}
        </View>
      )}
      {w.active && (
        <T kind="small">
          Прогулка уже началась. Исходный лимит —{' '}
          {formatTime(w.params.start + w.params.budget)}.
        </T>
      )}
      <View style={{ gap: 8 }}>
        <T kind="label">{ru.plan.interest}</T>
        <View style={s.wrap}>
          {Array.from(new Set(w.data.venues.map((v) => v.theme))).map((i) => (
            <Chip
              key={i}
              text={i.charAt(0).toUpperCase() + i.slice(1)}
              icon={themeIcon(i)}
              selected={i === interest}
              onPress={() => setInterest(i)}
            />
          ))}
        </View>
      </View>
      <Rule />
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={s.row}>
            <Icon name="ticket" size={19} />
            <T kind="label">{ru.plan.ticket}</T>
          </View>
          <T kind="small">
            {w.data.ticket.venueId} · сеанс {formatTime(w.data.ticket.start)}–
            {formatTime(w.data.ticket.end)}
          </T>
        </View>
        <Switch
          accessibilityLabel={ru.plan.ticket}
          disabled={w.active}
          value={ticket}
          onValueChange={setTicket}
          trackColor={{ false: '#91A097', true: c.green }}
          thumbColor={c.panel}
        />
      </View>
      {wide && pending}
      {wide && action}
      {w.active && (
        <Btn kind="quiet" onPress={() => router.navigate('/walk')}>
          {ru.plan.current}
        </Btn>
      )}
    </Card>
  );
  const guide = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ru.route.guide}
      onPress={() => router.push('/guide')}
      style={({ pressed }) => ({
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderRadius: 15,
        backgroundColor: pressed ? c.green : c.canopy,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
      })}
    >
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#6B9882',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="guide" color={c.gold} size={23} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          style={{
            fontFamily: serif,
            fontSize: 24,
            lineHeight: 29,
            color: c.headerInk,
          }}
        >
          {ru.route.guide}
        </Text>
        <Text style={{ fontSize: 14, color: c.headerMuted }}>
          {ru.demo.guideNote}
        </Text>
      </View>
      <Icon name="arrow" color={c.gold} />
    </Pressable>
  );
  const map = (
    <>
      <Atlas data={w.data} result={result} history={w.history} />
      <Preview w={w} r={result} />
    </>
  );
  return (
    <Shell
      action={
        <View style={{ gap: 6 }}>
          {pending}
          {action}
        </View>
      }
    >
      <PageTitle
        title={ru.plan.title}
        sub={ru.plan.intro}
        compact={!wide}
        action={
          wide ? (
            <Btn
              kind="secondary"
              icon="play"
              onPress={() => router.push('/late-demo')}
            >
              {ru.route.demo}
            </Btn>
          ) : undefined
        }
      />
      {!!notice && <Notice>{notice}</Notice>}
      {wide ? (
        <Columns
          ratio={1.63}
          left={map}
          right={
            <>
              {form}
              {guide}
            </>
          }
        />
      ) : (
        <>
          <Atlas data={w.data} result={result} history={w.history} />
          {form}
          {guide}
          <Btn
            kind="secondary"
            icon="play"
            onPress={() => router.push('/late-demo')}
          >
            {ru.route.demo}
          </Btn>
          <Preview w={w} r={result} />
        </>
      )}
    </Shell>
  );
}
