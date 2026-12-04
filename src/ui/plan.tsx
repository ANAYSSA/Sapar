import React, { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatTime, solve, selectedThemes, matchesInterest } from '../domain';
import { useWalk } from '../state/context';
import { changes, newWalk } from '../state/model';
import { applyWalkDraft, draftOf, type WalkDraft } from '../state/plan-draft';
import { useLocale } from '../i18n';
import { workspaceCopy } from '../home/workspace-copy';
import { Atlas } from './atlas';
import { Reveal } from './motion';
import { Btn, Card, Chip, Field, Notice, Rule, T, styles as s } from './atoms';
import { Editor } from './editor';
import { TicketPanel, Timeline } from './itinerary';
import { MetricStrip, Preview } from './summary';
import { Shell, Columns, useWide } from './shell';
import { Icon, themeIcon } from './icons';
import { ru } from './ru';
import { colors as c, serif } from './tokens';

export function CaseWorkspace({ tabs }: { tabs: ReactNode }) {
  const { language, t } = useLocale(),
    l = workspaceCopy[language];
  const { w, result, save, draftError, setDraftError, notice } = useWalk();
  const router = useRouter(),
    { view } = useLocalSearchParams<{ view?: string }>();
  const pane =
    view === 'result'
      ? 'result'
      : view === 'conditions'
        ? 'conditions'
        : 'plan';
  const show = (view: 'plan' | 'result' | 'conditions') =>
    router.setParams({ mode: 'case', view });
  const wide = useWide(),
    { height } = useWindowDimensions();
  const [draft, setDraft] = useState(() => draftOf(w));
  const [expanded, setExpanded] = useState(false),
    [keyboard, setKeyboard] = useState(false);
  const [busy, setBusy] = useState(false);
  const [restart, setRestart] = useState(false);
  useEffect(() => setDraft(draftOf(w)), [w]);
  useEffect(() => {
    const up = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboard(true);
      setExpanded(true);
    });
    const down = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboard(false),
    );
    return () => {
      up.remove();
      down.remove();
    };
  }, []);
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftOf(w));
  const update = <K extends keyof WalkDraft>(key: K, value: WalkDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (draftError) setDraftError('');
  };
  const allThemes = [...new Set(w.data.venues.map((v) => v.theme))];
  const toggleTheme = (value: string) =>
    update(
      'interests',
      draft.interests.includes(value)
        ? draft.interests.filter((i) => i !== value)
        : [...draft.interests, value],
    );
  const ticketDone = w.history.some((s) => s.isTicket),
    last = w.history.at(-1);
  const scheduleText = (id: string, start: number, end: number) =>
    id + ' ' + formatTime(start) + '–' + formatTime(end);
  function build() {
    if (busy) return;
    try {
      const next = applyWalkDraft(w, draft);
      const after = solve(next.data, next.params, next.history);
      const report = [];
      if (dirty) {
        const a = w.data.ticket,
          b = next.data.ticket;
        if (a.venueId !== b.venueId || a.start !== b.start || a.end !== b.end)
          report.push(
            'Билет: ' +
              scheduleText(a.venueId, a.start, a.end) +
              ' → ' +
              scheduleText(b.venueId, b.start, b.end) +
              '.',
          );
        report.push(changes(result, after));
      }
      setBusy(true);
      save(next, report.join(' '));
      Keyboard.dismiss();
      setExpanded(true);
      show('result');
    } catch (error) {
      setDraftError((error as Error).message);
      setExpanded(true);
    } finally {
      setBusy(false);
    }
  }
  function follow() {
    if (!w.active) save({ ...w, active: true });
    router.navigate('/walk');
  }
  const form = (
    <View style={{ gap: 13 }}>
      <View style={{ gap: 3 }}>
        <T kind="label">{l.sheet}</T>
        <T kind="small">{l.origin}</T>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Field
          title={ru.plan.start}
          value={draft.start}
          editable={!w.active}
          keyboardType="numbers-and-punctuation"
          onChangeText={(v) => update('start', v)}
          placeholder="10:00"
        />
        <Field
          title={ru.plan.budget}
          value={draft.budget}
          editable={!w.active}
          keyboardType="number-pad"
          onChangeText={(v) => update('budget', v)}
        />
      </View>
      <T kind="small">{l.budget}</T>
      {!w.active && (
        <View style={{ gap: 4 }}>
          <T kind="small">{l.tests}</T>
          <View style={s.wrap}>
            {[40, 60, 90, 95].map((n) => (
              <Chip
                key={n}
                text={n + ' мин'}
                selected={draft.budget === String(n)}
                onPress={() => update('budget', String(n))}
              />
            ))}
          </View>
        </View>
      )}
      {w.active && (
        <T kind="small">
          {'Прогулка уже началась. Исходный лимит — ' +
            formatTime(w.params.start + w.params.budget) +
            '.'}
        </T>
      )}
      {w.active &&
        (restart ? (
          <View style={{ gap: 9 }}>
            <Notice>{ru.plan.newWalkAsk}</Notice>
            <View style={[s.row, { flexWrap: 'wrap', gap: 9 }]}>
              <Btn
                icon="plus"
                onPress={() => {
                  setRestart(false);
                  save(newWalk(w), ru.plan.newWalkDone);
                  show('plan');
                }}
              >
                {ru.plan.newWalkYes}
              </Btn>
              <Btn kind="quiet" onPress={() => setRestart(false)}>
                {ru.plan.newWalkNo}
              </Btn>
            </View>
          </View>
        ) : (
          <Btn kind="secondary" icon="plus" onPress={() => setRestart(true)}>
            {ru.plan.newWalk}
          </Btn>
        ))}
      <Rule />
      <View style={{ gap: 4 }}>
        <T kind="label">{ru.plan.interest}</T>
        <T kind="small">{l.interests}</T>
      </View>
      <View style={s.wrap}>
        {allThemes.map((theme) => (
          <Chip
            key={theme}
            text={theme.charAt(0).toUpperCase() + theme.slice(1)}
            selected={draft.interests.includes(theme)}
            icon={themeIcon(theme)}
            onPress={() => toggleTheme(theme)}
          />
        ))}
      </View>
      <Rule />
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <View style={{ flex: 1, gap: 3 }}>
          <T kind="label">{ru.plan.ticket}</T>
          <T kind="small">
            {draft.ticket
              ? draft.venue + ' ' + draft.sessionStart + '–' + draft.sessionEnd
              : l.noTicket}
          </T>
        </View>
        <Switch
          accessibilityLabel={t(ru.plan.ticket)}
          value={draft.ticket}
          disabled={w.active || !!result.ticketIssue}
          onValueChange={(v) => update('ticket', v)}
          trackColor={{ false: '#91A097', true: c.green }}
          thumbColor={c.panel}
        />
      </View>
      {draft.ticket && (
        <View style={{ gap: 9 }}>
          <T kind="small">{l.venue}</T>
          {ticketDone ? (
            <T>{draft.venue}</T>
          ) : (
            <View style={s.wrap}>
              {w.data.venues.map((v) => (
                <Chip
                  key={v.id}
                  text={v.id}
                  label={l.venue + ' ' + v.id}
                  selected={v.id === draft.venue}
                  onPress={() => update('venue', v.id)}
                />
              ))}
            </View>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Field
              title={ru.demo.sessionStart}
              value={draft.sessionStart}
              editable={!ticketDone}
              onChangeText={(v) => update('sessionStart', v)}
              keyboardType="numbers-and-punctuation"
            />
            <Field
              title={ru.demo.sessionEnd}
              value={draft.sessionEnd}
              editable={!ticketDone}
              onChangeText={(v) => update('sessionEnd', v)}
              keyboardType="numbers-and-punctuation"
            />
          </View>
        </View>
      )}
      {result.ticketIssue && (
        <Btn kind="secondary" icon="ticket" onPress={() => show('result')}>
          {ru.ticket.title}
        </Btn>
      )}
    </View>
  );
  const error = draftError ? (
    <Notice error>{t(draftError) + ' ' + l.valid}</Notice>
  ) : null;
  const resultView = (
    <View style={{ gap: 15 }}>
      <MetricStrip w={w} r={result} compact />
      <TicketPanel w={w} result={result} save={save} compact />
      {!!w.history.length && (
        <>
          <T kind="label">{ru.route.history}</T>
          <Timeline stops={w.history} origin="S" />
        </>
      )}
      {result.stops.length ? (
        <>
          <T kind="label">{ru.route.itinerary}</T>
          <Timeline stops={result.stops} origin={last?.id ?? 'S'} />
        </>
      ) : (
        <View style={{ gap: 6 }}>
          <T kind="label">{l.noStops}</T>
          {Object.entries(result.reasons)
            .filter(([id]) =>
              matchesInterest(
                w.params,
                w.data.venues.find((v) => v.id === id)?.theme,
              ),
            )
            .map(([id, reason]) => (
              <T key={id} kind="small">
                {reason}
              </T>
            ))}
        </View>
      )}
      <Btn
        kind="secondary"
        icon="venues"
        onPress={() => router.push('/venues')}
      >
        {l.details}
      </Btn>
    </View>
  );
  const panelControls = (
    <View style={{ flexDirection: 'row', gap: 5, flexWrap: 'wrap' }}>
      {(
        [
          ['plan', l.edit],
          ['result', ru.route.itinerary],
          ['conditions', l.travel],
        ] as const
      ).map(([target, label]) => (
        <Chip
          key={target}
          text={label}
          selected={pane === target}
          onPress={() => {
            show(target);
            setExpanded(true);
          }}
        />
      ))}
    </View>
  );
  const submit =
    pane === 'plan' ? (
      <Btn onPress={build} icon="route" disabled={busy}>
        {dirty ? l.apply : l.build}
      </Btn>
    ) : pane === 'result' && (result.stops.length > 0 || w.active) ? (
      <Btn onPress={follow} icon="walk">
        {w.active ? l.current : l.startWalk}
      </Btn>
    ) : null;
  const body = (
    <View style={{ gap: 14 }}>
      {panelControls}
      {wide && pane === 'plan' && error}
      {wide && submit}
      {!!notice && <Notice>{notice}</Notice>}
      {pane === 'plan' ? (
        <>
          {dirty && !draftError && <T kind="small">{l.dirty}</T>}
          {form}
        </>
      ) : pane === 'result' ? (
        resultView
      ) : (
        <Editor initialGroup="travel" />
      )}
    </View>
  );
  const map = <Atlas data={w.data} result={result} history={w.history} />;
  const caption = (
    <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
      <Icon name="pin" size={15} />
      <T kind="small">{l.caseTag + ' · ' + l.fixed}</T>
    </View>
  );
  if (wide)
    return (
      <Shell>
        {tabs}
        <Columns
          ratio={1.58}
          left={
            <View style={{ gap: 15 }}>
              {map}
              {caption}
              <Rule />
              <Preview w={w} r={result} />
              <View style={s.wrap}>
                <Btn
                  kind="secondary"
                  icon="play"
                  onPress={() => router.push('/late-demo')}
                >
                  {l.quickDemo}
                </Btn>
                <Btn kind="quiet" onPress={() => router.push('/demo')}>
                  {l.testMode}
                </Btn>
              </View>
            </View>
          }
          right={
            <Card
              style={{ gap: 14, borderTopWidth: 3, borderTopColor: c.green }}
            >
              <Text
                style={{
                  fontSize: 33,
                  lineHeight: 38,
                  fontFamily: serif,
                  color: c.ink,
                }}
              >
                {pane === 'result'
                  ? l.result
                  : pane === 'conditions'
                    ? l.reference
                    : l.prepare}
              </Text>
              {body}
            </Card>
          }
        />
      </Shell>
    );
  const isSmallKeyboard = keyboard || height < 490;
  return (
    <Shell workspace>
      {!isSmallKeyboard && tabs}
      <View style={{ flex: 1, minHeight: 0, backgroundColor: c.soft }}>
        {!isSmallKeyboard && (
          <ScrollView
            style={{ flex: 1, minHeight: 0 }}
            contentContainerStyle={{
              gap: 9,
              paddingHorizontal: 6,
              paddingBottom: 6,
            }}
            keyboardShouldPersistTaps="handled"
          >
            {map}
            {!expanded && (
              <View style={{ paddingHorizontal: 9, gap: 7 }}>
                {caption}
                <Preview w={w} r={result} />
              </View>
            )}
          </ScrollView>
        )}
        <Reveal
          identity={String(expanded) + pane}
          style={{
            maxHeight: isSmallKeyboard
              ? '100%'
              : expanded
                ? height < 720
                  ? '80%'
                  : '72%'
                : '47%',
            flex: isSmallKeyboard ? 1 : undefined,
            backgroundColor: c.panel,
            borderTopWidth: 1,
            borderColor: c.border,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            padding: 12,
            gap: 7,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={expanded ? l.collapse : l.expand}
            accessibilityState={{ expanded }}
            onPress={() => {
              Keyboard.dismiss();
              setExpanded(!expanded);
            }}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 43,
              gap: 3,
            }}
          >
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 3,
                backgroundColor: '#96A9A1',
              }}
            />
            <Text style={{ fontWeight: '700', fontSize: 16, color: c.green }}>
              {pane === 'result' ? l.result : l.sheet} {expanded ? '⌄' : '⌃'}
            </Text>
          </Pressable>
          {expanded ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ flexShrink: 1, minHeight: 0 }}
              contentContainerStyle={{ paddingBottom: 6 }}
            >
              {body}
            </ScrollView>
          ) : (
            <T kind="small">
              {formatTime(w.params.start) +
                ' · ' +
                w.params.budget +
                ' ' +
                (language === 'en' ? 'min' : 'мин') +
                ' · ' +
                selectedThemes(w.params)
                  .map((x) => t(x))
                  .join(', ')}
            </T>
          )}
          {pane === 'plan' && error}
          {submit}
        </Reveal>
      </View>
    </Shell>
  );
}
