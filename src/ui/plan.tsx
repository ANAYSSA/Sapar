import { ru } from './ru';
import { CityFeature } from '../home/feature';
import { homeCopy } from '../home/copy';
import { useLocale } from '../i18n';
import React, { useEffect, useState } from 'react';
import { Keyboard, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useWalk } from '../state/context';
import { applyParams, changes } from '../state/model';
import { formatTime, parseTime, selectedThemes, solve } from '../domain';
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
import { colors as c } from './tokens';
import { Columns, Shell, useWide } from './shell';
import { Preview } from './summary';

export function Plan() {
  const {language, t} = useLocale(), copy = homeCopy[language];
  const [openQuarter,setOpenQuarter] = useState(0);
  const { w, result, save, draftError, setDraftError, notice } = useWalk(),
    router = useRouter(),
    wide = useWide();
  const [start, setStart] = useState('10:00'),
    [budget, setBudget] = useState('60'),
    [interests, setInterests] = useState<string[]>(['музыка']),
    [ticket, setTicket] = useState(false);
  useEffect(() => {
    setStart(formatTime(w.params.start));
    setBudget(String(w.params.budget));
    setInterests(selectedThemes(w.params));
    setTicket(w.params.ticket);
  }, [w]);
  const [calculating,setCalculating] = useState(false);
  function submit() {
    if(calculating)return;
    setCalculating(true);
    requestAnimationFrame(() => {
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
          interest: interests[0],
          ...(interests.length > 1 ? {additionalInterests: interests.slice(1)} : {}),
          ticket,
        }),
        updated = solve(next.data, next.params, next.history);
      const changed =
        parsedStart !== w.params.start ||
        Number(budget) !== w.params.budget ||
        interests.join('|') !== selectedThemes(w.params).join('|') ||
        ticket !== w.params.ticket;
      const msg =
        changed && !ticket && !w.params.ticket ? changes(result, updated) : '';
      save(next, msg);
      Keyboard.dismiss();
      router.navigate('/route');
    } catch (e) {
      setDraftError((e as Error).message);
    } finally { setCalculating(false); }
    });
  }
  const action = (
    <Btn onPress={submit} icon="route" disabled={calculating}>
      {calculating ? ({ru:'Расчёт…',kk:'Есептелуде…',en:'Calculating…'} as const)[language] : ru.plan.build}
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
        <View style={{flexShrink:1,gap:3}}><T kind="heading">{copy.plan}</T><T kind="small">{copy.origin}</T></View>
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
      <T kind="small">{copy.budget}</T>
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
        <T kind="small">{copy.multi}</T>
        <View style={s.wrap}>
          {Array.from(new Set(w.data.venues.map((v) => v.theme))).map((i) => (
            <Chip
              key={i}
              text={i.charAt(0).toUpperCase() + i.slice(1)}
              icon={themeIcon(i)}
              selected={interests.includes(i)}
              onPress={() => setInterests(current => current.includes(i) ? (current.length > 1 ? current.filter(x => x !== i) : current) : [...current, i])}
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
          accessibilityLabel={t(ru.plan.ticket)}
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
  const preview = <View style={{flexDirection:wide?'row':'column',flexWrap:'wrap',gap:10,alignItems:wide?'center':'stretch',justifyContent:'space-between'}}><Preview w={w} r={result}/><Btn icon="venues" kind="secondary" onPress={()=>setOpenQuarter(n=>n+1)}>{copy.district}</Btn></View>;
  return (
    <Shell
      action={
        <View style={{ gap: 6 }}>
          {pending}
          {action}
        </View>
      }
    >
      {!!notice && <Notice>{notice}</Notice>}
      {wide ? (
        <Columns ratio={1.59} left={<><CityFeature/>{preview}</>} right={form}/>
      ) : <><CityFeature/>{form}{preview}</>}
      <PageTitle title={copy.model} sub={copy.planIntro} compact={!wide}
        action={<Btn kind="secondary" icon="play" onPress={()=>router.push('/late-demo')}>{copy.demo}</Btn>}/>
      <Atlas data={w.data} result={result} history={w.history} openRequest={openQuarter}/>
    </Shell>
  );
}
