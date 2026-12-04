import { LocalizedText as Text, useLocale } from '../i18n';
import { ru } from './ru';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatTime as ft } from '../domain';
import { presets } from '../data';
import { useWalk } from '../state/context';
import { fresh, fromPreset } from '../state/model';
import recorded from '../../experiments/results/summary.json';
import { LabActions } from '../lab/actions';
import type {Run} from '../lab/export';
import { makeScenarios } from '../../experiments/scenarios';
import {
  Btn,
  Card,
  Chip,
  Notice,
  PageTitle,
  Rule,
  T,
  styles as s,
} from './atoms';
import { Icon } from './icons';
import { Columns, Shell, useWide } from './shell';
import { Editor } from './editor';
import { colors as c, serif } from './tokens';

const modes: Record<string, string> = {
  A: ru.experiment.alphabetical,
  B: ru.experiment.earliest,
  C: ru.experiment.exact,
};
const tabs = [
  ['presets', ru.demo.presets],
  ['edit', ru.demo.editor],
  ['experiment', ru.demo.experiment],
];
function Experiment({ load }: { load: (id: string) => void }) {
  const [live,setLive] = useState<Run|null>(null);
  const summary = live ? {...recorded, ...live, scenarioCount:live.inputs.length} : recorded;
  const [id, setId] = useState(recorded.rows[0]?.id ?? ''),
    [mode, setMode] = useState('C');
  const [map, variant] = id.split(/-(?=base$|edge$|early$)/);
  const scenarios = summary.rows.filter((r) => r.mode === 'C'),
    row = summary.rows.find((r) => r.id === id && r.mode === mode);
  const pick = (id: string) => setId(id);
  return (
    <Columns
      ratio={0.9}
      left={
        <Card>
          <T kind="heading">{ru.experiment.title}</T>
          <LabActions run={live} onRun={setLive}/>
          <T>
            Четыре карты, три независимых условия на каждой. Эталон проверяет
            все последовательности площадок.
          </T>
          {summary.modes.map((m) => (
            <View
              key={m.mode}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <Text
                style={{
                  fontFamily: serif,
                  fontSize: 32,
                  color: c.green,
                  width: 30,
                }}
              >
                {m.mode}
              </Text>
              <View style={{ flex: 1 }}>
                <T kind="label">{modes[m.mode]}</T>
                <View style={{height:7,backgroundColor:c.soft,borderRadius:4,overflow:"hidden",marginVertical:5}}><View style={{width:`${100*m.optimal/Math.max(1,summary.feasibleCount)}%`,height:7,backgroundColor:c.green}}/></View>
                <T kind="small">
                  Достижимость {m.reachabilityCorrect}/{summary.scenarioCount} ·
                  оптимальные расписания {m.optimal}/{summary.feasibleCount}
                </T>
              </View>
            </View>
          ))}
          <Rule />
          <T kind="small">{summary.counterexample}</T>
        </Card>
      }
      right={
        row && (
          <Card>
            <T kind="heading">{ru.experiment.result}</T>
            <T kind="label">{ru.experiment.map}</T>
            <View style={s.wrap}>
              {scenarios
                .filter((r) => r.id.endsWith('-base'))
                .map((r) => (
                  <Chip
                    key={r.id}
                    text={r.scenario.split(' · ')[0]}
                    selected={r.id.startsWith(map + '-')}
                    onPress={() => pick(r.id.replace(/-base$/, '-' + variant))}
                  />
                ))}
            </View>
            <T kind="label">{ru.experiment.variant}</T>
            <View style={s.wrap}>
              {scenarios
                .filter((r) => r.id.startsWith(map + '-'))
                .map((r) => (
                  <Chip
                    key={r.id}
                    text={r.scenario.split(' · ')[1]}
                    selected={id === r.id}
                    onPress={() => pick(r.id)}
                  />
                ))}
            </View>
            <T kind="label">{ru.experiment.algorithm}</T>
            <View style={s.wrap}>
              {Object.keys(modes).map((m) => (
                <Chip
                  key={m}
                  text={m + ' · ' + modes[m]}
                  selected={mode === m}
                  onPress={() => setMode(m)}
                />
              ))}
            </View>
            <Rule />
            <T kind="label">{ru.experiment.reference}</T>
            <T>
              {row.expectedFeasible
                ? row.expectedIds.join(' → ')
                : ru.experiment.unreachable}
            </T>
            <T kind="label">Результат {mode}</T>
            <T>
              {row.feasible ? row.ids.join(' → ') : ru.experiment.unreachable}
            </T>
            {row.feasible ? (
              <T kind="small">
                Дополнительных визитов {row.count} · ожидание {row.waiting} мин
                · выход {ft(row.end!)}
              </T>
            ) : (
              <T kind="small">
                {row.reason?.replace(/\.$/, '')}. Прибытие{' '}
                {row.arrival !== null ? ft(row.arrival) : '—'} · опоздание{' '}
                {row.late ?? '—'} мин.
              </T>
            )}
            <T kind="small">
              Время расчёта в контрольном прогоне — {row.runtimeMs.toFixed(4)}{' '}
              мс.
            </T>
            <Btn kind="secondary" onPress={() => load(id)}>
              {ru.experiment.open}
            </Btn>
          </Card>
        )
      }
    />
  );
}
export function Demo() {
  const { t } = useLocale();
  const router = useRouter(),
    { section, venue } = useLocalSearchParams<{
      section?: string;
      venue?: string;
    }>();
  const { w, save, notice } = useWalk();
  const tab = tabs.some(([key]) => key === section) ? section : 'presets';
  const wide = useWide();
  const change = (v: string) => router.setParams({ section: v });
  function load(id: string) {
    const next = fromPreset(id);
    save(next);
    router.navigate(next.active ? '/walk' : '/route');
  }
  function experimentMap(id: string) {
    const selected = makeScenarios().find((s) => s.id === id);
    if (selected) {
      save(
        {
          data: selected.data,
          params: selected.params,
          history: [],
          active: false,
          waived: false,
        },
        'Открыта карта «' + selected.label + '».',
      );
      change('edit');
    }
  }
  return (
    <Shell>
      <PageTitle title={ru.demo.title} sub={ru.demo.intro} compact={!wide} />
      <View style={s.wrap}>
        {tabs.map(([key, name]) => (
          <Chip
            key={key}
            text={name}
            selected={tab === key}
            onPress={() => change(key)}
          />
        ))}
      </View>
      {!!notice && <Notice>{notice}</Notice>}
      {tab === 'presets' ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {presets.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={t(p.name)}
                onPress={() => load(p.id)}
                style={({ pressed }) => [
                  {
                    flexGrow: 1,
                    flexBasis: wide ? '30%' : '100%',
                    minHeight: 105,
                    borderRadius: 15,
                    borderColor: c.border,
                    borderWidth: 1,
                    padding: 18,
                    backgroundColor: pressed ? c.mint : c.panel,
                    flexDirection: 'row',
                    gap: 9,
                    alignItems: 'center',
                  },
                ]}
              >
                <View style={{ flex: 1, gap: 5 }}>
                  <T kind="heading" style={{ fontSize: 24, lineHeight: 28 }}>
                    {p.name}
                  </T>
                  <T kind="small">{p.description}</T>
                </View>
                <Icon
                  name={
                    p.params.ticket
                      ? 'ticket'
                      : p.exits.length
                        ? 'walk'
                        : 'route'
                  }
                  size={24}
                  color={c.brass}
                />
              </Pressable>
            ))}
          </View>
          <Btn
            kind="secondary"
            onPress={() => {
              save(fresh(), ru.demo.resetDone);
              router.navigate({pathname:'/city',params:{mode:'case',view:'plan'}});
            }}
          >
            {ru.demo.reset}
          </Btn>
        </>
      ) : tab === 'edit' ? (
        <>
          <Editor
            key={venue ?? w.data.venues.map((v) => v.id).join('')}
            initialId={venue}
          />
          <Btn
            kind="secondary"
            onPress={() => router.navigate(w.active ? '/walk' : '/route')}
          >
            {ru.demo.openRoute}
          </Btn>
        </>
      ) : (
        <Experiment load={experimentMap} />
      )}
    </Shell>
  );
}
