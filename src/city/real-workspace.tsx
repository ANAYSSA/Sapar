import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shell } from '../ui/shell';
import { useLocale } from '../i18n';
import { useRouter } from 'expo-router';
import {
  Btn,
  Card,
  Chip,
  Field,
  Notice,
  T,
  styles as shared,
} from '../ui/atoms';
import { colors as c, serif } from '../ui/tokens';
import { formatTime, parseTime } from '../domain';
import { useGuide } from '../guide/context';
import { CityMap, type MapPlace } from './Map';
import { catalog, catalogById, tagCounts } from './catalog-model';
import { realCopy } from './real-copy';
import { storyNote, storyOf } from './stories';
import {
  RealInputError,
  realWindows,
  type RealInput,
  type RealReason,
} from './real-planner';
import {
  applyReal,
  followReal,
  formatWindows,
  selectReal,
  useRealWalk,
} from './real-store';

const mapPlaces: MapPlace[] = catalog.map((v) => ({
  id: v.id,
  lat: v.lat,
  lon: v.lng,
  name: v.name,
  category: v.tags.includes('museums')
    ? 'museum'
    : v.tags.includes('concerts')
      ? 'music'
      : 'architecture',
}));
const org = (url: string) => new URL(url).host.replace(/^www\./, '');
const pointLabel = {
  ru: 'Точка старта',
  kk: 'Бастау нүктесі',
  en: 'Starting point',
};
const keyOf = (p: RealInput['origin']) => p.id ?? '@origin';
function formOf(input: RealInput) {
  return {
    date: input.date,
    time: formatTime(input.start),
    budget: String(input.budget),
    origin: input.origin,
    tags: input.tags,
    sessionId: input.session?.venueId ?? '',
    begin: formatTime(input.session?.start ?? 840),
    end: formatTime(input.session?.end ?? 900),
    sessionDate: input.session?.date ?? input.date,
  };
}
type SettingsLayerProps = React.PropsWithChildren<{
  title: string;
  closeLabel: string;
  onClose: () => void;
}>;

function SettingsLayer({ title, closeLabel, onClose, children }: SettingsLayerProps) {
  const android = Platform.OS === 'android';
  const safe = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [imeTop, setImeTop] = useState<number | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);

  useEffect(() => {
    if (!android) return;
    const show = Keyboard.addListener('keyboardDidShow', (e) => setImeTop(e.endCoordinates.screenY));
    const hide = Keyboard.addListener('keyboardDidHide', () => setImeTop(null));
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => { show.remove(); hide.remove(); back.remove(); };
  }, [android, onClose]);

  function revealInput() {
    if (!android || imeTop === null) return;
    // Window coordinates also work when Android resizes the Activity for IME.
    TextInput.State.currentlyFocusedInput()?.measureInWindow((_x, y, _w, h) => {
      const overlap = y + h + 12 - imeTop;
      if (overlap > 0) scroll.current?.scrollTo({ y: offset.current + overlap, animated: false });
    });
  }

  const content = (
    <>
      <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} />
      <View accessibilityViewIsModal style={ui.sheet}>
        <View style={ui.disclosure}>
          <Text style={ui.name}>{title}</Text>
          <Btn kind="quiet" onPress={onClose}>{closeLabel}</Btn>
        </View>
        <ScrollView
          ref={scroll}
          onLayout={android ? revealInput : undefined}
          onScroll={android ? (e) => { offset.current = e.nativeEvent.contentOffset.y; } : undefined}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 17, paddingBottom: 35, gap: 12 }}
        >{children}</ScrollView>
      </View>
    </>
  );

  if (android) {
    // An Android Dialog owns a second Window whose IME may cover its content.
    // Keep the sheet inside the Activity and cap it at the actual keyboard top.
    const bottom = Math.min(height - safe.bottom, imeTop ?? height);
    return (
      <View style={[StyleSheet.absoluteFill, { zIndex: 15, backgroundColor: 'rgba(9,34,30,.42)' }]}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: safe.top, height: Math.max(1, bottom - safe.top), justifyContent: 'flex-end' }}>
          {content}
        </View>
      </View>
    );
  }
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={ui.modal}>
        {content}
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function RealWorkspace({ tabs }: { tabs: React.ReactNode }) {
  const router = useRouter();
  const { language } = useLocale(),
    { w, tag, reason, sale } = realCopy(language),
    { openGuide } = useGuide(),
    wide = useWindowDimensions().width >= 900;
  const state = useRealWalk(),
    { input, result } = state,
    selected = catalogById.get(state.selectedId)!;
  const [form, setForm] = useState(() => formOf(input)),
    [tab, setTab] = useState<'plan' | 'result'>('plan'),
    [expanded, setExpanded] = useState(false),
    [showAll, setShowAll] = useState(false),
    [showWhy, setShowWhy] = useState(false),
    [sheet, setSheet] = useState(false),
    [picking, setPicking] = useState(false),
    [query, setQuery] = useState(''),
    [originQuery, setOriginQuery] = useState(''),
    [error, setError] = useState(''),
    [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const closeSheet = React.useCallback(() => {
    Keyboard.dismiss();
    setSheet(false);
  }, []);
  const hydrated = useRef(false);
  useEffect(() => {
    if (state.ready && !hydrated.current) {
      setForm(formOf(state.input));
      hydrated.current = true;
      if (state.progress !== null) setTab('result');
    }
  }, [state.ready, state.input, state.progress]);
  const dirty = JSON.stringify(form) !== JSON.stringify(formOf(input));
  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((old) => ({ ...old, [key]: value }));
    setError('');
  };
  const pick = (id: string, fly = false) => {
    selectReal(id);
    if (fly) {
      Keyboard.dismiss();
      setFocus((old) => ({ id, n: (old?.n ?? 0) + 1 }));
    }
  };
  const chooseOrigin = (origin: RealInput['origin']) => {
    if (state.progress !== null) {
      setError(w('editing'));
      return;
    }
    update('origin', origin);
    setPicking(false);
    setTab('plan');
    if (!wide) setSheet(true);
  };
  const open = (url: string) =>
    void Linking.openURL(url).catch(() => setError(url));
  function apply() {
    if (state.progress !== null) {
      setError(w('editing'));
      return;
    }
    let start: number,
      begin = 0,
      end = 0;
    try {
      start = parseTime(form.time);
    } catch {
      setError(w('invalidStart'));
      return;
    }
    if (!/^\d+$/.test(form.budget)) {
      setError(w('invalidBudget'));
      return;
    }
    if (form.sessionId) {
      try {
        begin = parseTime(form.begin);
        end = parseTime(form.end);
      } catch {
        setError(w('invalidSession'));
        return;
      }
    }
    try {
      applyReal({
        origin: form.origin,
        date: form.date,
        start,
        budget: Number(form.budget),
        tags: form.tags,
        session: form.sessionId
          ? {
              venueId: form.sessionId,
              start: begin,
              end,
              date: form.sessionDate,
            }
          : null,
      });
      if (!form.sessionId)
        setForm((old) => ({
          ...old,
          time: formatTime(start),
          budget: String(Number(form.budget)),
          sessionDate: form.date,
        }));
      setError('');
      Keyboard.dismiss();
      setTab('result');
    } catch (e) {
      const field = e instanceof RealInputError ? e.field : 'date';
      setError(
        w(
          (
            {
              date: 'invalidDate',
              budget: 'invalidBudget',
              start: 'invalidStart',
              session: 'invalidSession',
              tags: 'invalidTags',
              origin: 'invalidOrigin',
              catalog: 'unknown',
            } as const
          )[field],
        ),
      );
    }
  }
  const textFilter = query.trim().toLocaleLowerCase();
  const matches = useMemo(
    () =>
      catalog.filter((v) =>
        [...Object.values(v.name), v.address].some((x) =>
          x.toLocaleLowerCase().includes(textFilter),
        ),
      ),
    [textFilter],
  );
  const displayOrigin = form.origin,
    basePlaces = useMemo(
      () =>
        displayOrigin.id
          ? mapPlaces
          : [
              ...mapPlaces,
              {
                id: '@origin',
                lat: displayOrigin.lat,
                lon: displayOrigin.lng,
                name: pointLabel,
                category: 'start',
              },
            ],
      [displayOrigin],
    );
  // Display only an applied route; unsaved changes never splice new coordinates into an old route.
  const sameOrigin =
    form.origin.id === input.origin.id &&
    form.origin.lat === input.origin.lat &&
    form.origin.lng === input.origin.lng;
  const originKey = keyOf(displayOrigin);
  const ids = useMemo(
    () =>
      sameOrigin
        ? [
            originKey,
            ...result.stops
              .map((s) => s.id)
              .filter((id, i) => i > 0 || id !== originKey),
          ]
        : [originKey],
    [sameOrigin, originKey, result],
  );
  const visited = result.stops.slice(0, state.progress ?? 0).map((s) => s.id),
    next = state.progress === null ? null : result.stops[state.progress];
  const day = (() => {
    try {
      return realWindows(selected, form.date);
    } catch {
      return null;
    }
  })();
  const detailHours =
    selected.access_type === 'ticketed_session'
      ? w('sessionOnly')
      : formatWindows(day, w('closed'), w('unverified'));
  const why = (r: RealReason) =>
    reason(r.code) +
    (r.end !== undefined
      ? ' · ' + formatTime(r.end)
      : r.arrival !== undefined
        ? ' · ' + formatTime(r.arrival)
        : '') +
    (r.limit !== undefined ? ' / ' + formatTime(r.limit) : '');
  const focusMarker = (id: string) => {
    if (id === '@origin') return;
    pick(id);
  };
  const panel = (body: React.ReactNode) => (
    <View style={{ gap: 14 }}>{body}</View>
  );
  const params = panel(
    <>
      <View style={ui.note}>
        <T kind="small">{w('from')}</T>
        <T kind="label">
          {catalogById.get(form.origin.id ?? '')?.name[language] ?? w('custom')}
        </T>
        <Field
          title={w('searchOrigin')}
          value={originQuery}
          onChangeText={setOriginQuery}
          maxLength={100}
        />
        {originQuery.trim().length >= 2 &&
          catalog
            .filter((v) =>
              [...Object.values(v.name), v.address].some((s) =>
                s
                  .toLocaleLowerCase()
                  .includes(originQuery.trim().toLocaleLowerCase()),
              ),
            )
            .slice(0, 5)
            .map((v) => (
              <Btn
                key={v.id}
                kind="secondary"
                onPress={() => {
                  setOriginQuery('');
                  pick(v.id, true);
                  chooseOrigin({ id: v.id, lat: v.lat, lng: v.lng });
                }}
              >
                {v.name[language]}
              </Btn>
            ))}
        <Btn
          kind="quiet"
          onPress={() => {
            setSheet(false);
            setPicking(true);
          }}
        >
          {w('pick')}
        </Btn>
      </View>
      <View style={shared.wrap}>
        <View
          style={{
            flexDirection: 'row',
            flexGrow: 1,
            flexBasis: wide ? 140 : '100%',
            minWidth: 140,
          }}
        >
          <Field
            title={w('date')}
            value={form.date}
            maxLength={10}
            onChangeText={(s) => update('date', s)}
          />
        </View>
        <Field
          title={w('start')}
          value={form.time}
          maxLength={5}
          onChangeText={(s) => update('time', s)}
        />
        <Field
          title={w('budget')}
          value={form.budget}
          keyboardType="number-pad"
          maxLength={4}
          onChangeText={(s) => update('budget', s)}
        />
      </View>
      <T kind="small">{w('dateHint')} · 2026–2028</T>
      <Pressable
        accessibilityRole="button"
        onPress={() => setExpanded((x) => !x)}
        style={ui.disclosure}
      >
        <T kind="label">
          {w('interests')} · {form.tags.length}
        </T>
        <T>{expanded ? '−' : '+'}</T>
      </Pressable>
      {expanded && (
        <>
          <T kind="small">{w('any')}</T>
          <View style={shared.wrap}>
            {Object.entries(tagCounts).map(([key, n]) => (
              <Chip
                key={key}
                text={tag(key) + ' · ' + n}
                selected={form.tags.includes(key)}
                onPress={() =>
                  update(
                    'tags',
                    form.tags.includes(key)
                      ? form.tags.filter((v) => v !== key)
                      : [...form.tags, key],
                  )
                }
              />
            ))}
          </View>
        </>
      )}
      {form.sessionId && (
        <View style={ui.note}>
          <T kind="label">
            {w('session')} · {catalogById.get(form.sessionId)?.name[language]}
          </T>
          <T kind="small">
            {w('userTime')} · {form.sessionDate}
          </T>
          <View style={shared.wrap}>
            <Field
              title={w('begins')}
              value={form.begin}
              onChangeText={(s) => update('begin', s)}
            />
            <Field
              title={w('end')}
              value={form.end}
              onChangeText={(s) => update('end', s)}
            />
          </View>
          <Btn kind="quiet" onPress={() => update('sessionId', '')}>
            {w('remove')}
          </Btn>
        </View>
      )}
      {dirty && <T kind="small">{w('save')}</T>}
      <Btn
        disabled={!state.ready || state.progress !== null}
        onPress={apply}
        icon="route"
      >
        {w('plan')}
      </Btn>
      {state.progress !== null && <Notice>{w('editing')}</Notice>}
    </>,
  );
  const schedule = panel(
    <>
      <View style={ui.metrics}>
        <View>
          <Text style={ui.muted}>{w('finish')}</Text>
          <Text style={ui.number}>{formatTime(result.end)}</Text>
        </View>
        <View>
          <Text style={ui.muted}>{w('slack')}</Text>
          <Text style={ui.number}>
            {result.slack} {w('minutes')}
          </Text>
        </View>
      </View>
      <T kind="small">
        {formatTime(input.start)}–{formatTime(result.end)} · {w('sum')}{' '}
        {result.spent} {w('minutes')} · {w('travel')}{' '}
        {result.stops.reduce((v, s) => v + s.travel.minutes, 0)} · {w('wait')}{' '}
        {result.waiting}
      </T>
      {!!result.ticketIssue && (
        <Notice error>
          {(result.ticketIssue.code === 'search-limit'
            ? w('strategy')
            : w('exhausted')) +
            ' ' +
            why(result.ticketIssue)}
        </Notice>
      )}
      {result.feasible && result.stops.length === 0 && (
        <Notice>{w('no')}</Notice>
      )}
      {result.strategy === 'bounded' && <T kind="small">{w('strategy')}</T>}
      {state.progress === null && result.stops.length > 0 && (
        <Btn icon="walk" onPress={() => followReal(0)}>
          {w('startWalk')}
        </Btn>
      )}
      {state.progress !== null && (
        <View style={ui.note}>
          <T kind="label">
            {next
              ? w('next') + ' · ' + catalogById.get(next.id)!.name[language]
              : w('done')}
          </T>
          {next && (
            <>
              <Btn
                kind="secondary"
                onPress={() => {
                  const dest = catalogById.get(next.id)!;
                  const from = state.progress
                    ? catalogById.get(result.stops[state.progress - 1].id)!
                    : input.origin;
                  open(
                    'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=' +
                      encodeURIComponent(from.lat + ',' + from.lng) +
                      '&destination=' +
                      encodeURIComponent(dest.lat + ',' + dest.lng),
                  );
                }}
              >
                {w('navigate')}
              </Btn>
              <Btn onPress={() => followReal((state.progress ?? 0) + 1)}>
                {w('complete')}
              </Btn>
            </>
          )}
          <Btn kind="quiet" onPress={() => followReal(null)}>
            {w('resetWalk')}
          </Btn>
        </View>
      )}
      {result.stops.map((s, i) => (
        <Pressable
          key={s.id}
          accessibilityRole="button"
          onPress={() => {
            pick(s.id, true);
            if (!wide) setSheet(false);
          }}
          style={ui.stop}
        >
          <Text style={ui.sequence}>{i + 1}</Text>
          <View style={{ flex: 1, gap: 3 }}>
            <T kind="label">{catalogById.get(s.id)!.name[language]}</T>
            <T>
              {formatTime(s.start)}–{formatTime(s.end)}
              {s.isTicket ? ' · ' + w('session') : ''}
            </T>
            <T kind="small">
              {w('arrival')} {formatTime(s.arrival)} · {w('wait')} {s.wait}{' '}
              {w('minutes')}
            </T>
            <T kind="small">
              {w(s.travel.method)} · {s.travel.meters} {w('metre')} ·{' '}
              {s.travel.minutes} {w('minutes')}
            </T>
            {visited.includes(s.id) && <T kind="small">✓ {w('visited')}</T>}
          </View>
        </Pressable>
      ))}
      <Btn kind="quiet" onPress={() => setShowWhy(!showWhy)}>
        {w('others')}
      </Btn>
      {showWhy &&
        Object.entries(result.reasons).map(([id, r]) => (
          <T key={id} kind="small">
            {catalogById.get(id)?.name[language]} · {why(r)}
          </T>
        ))}
    </>,
  );
  const pane = (
    <View style={{ gap: 15 }}>
      <View style={shared.wrap}>
        <Chip
          text={w('params')}
          selected={tab === 'plan'}
          onPress={() => setTab('plan')}
        />
        <Chip
          text={w('schedule')}
          selected={tab === 'result'}
          onPress={() => setTab('result')}
        />
      </View>
      {error && <Notice error>{error}</Notice>}
      {state.issue && <Notice error>{w('storage')}</Notice>}
      {tab === 'plan' ? params : schedule}
    </View>
  );
  const page = (
    <Shell>
      {tabs}
      <View style={{ gap: 16 }}>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'baseline',
        }}
      >
        <Text
          accessibilityRole="header"
          style={[
            ui.name,
            { fontSize: wide ? 38 : 30, lineHeight: wide ? 46 : 37 },
          ]}
        >
          {w('cityTitle')}
        </Text>
        <T kind="small">
          {w('places')} · {catalog.length} /{' '}
          {catalog.filter((v) => v.hours !== null).length} {w('withHours')}
        </T>
      </View>
      {!wide && (
        <Btn icon="route" onPress={() => setSheet(true)}>
          {w(tab === 'plan' ? 'params' : 'schedule')}
        </Btn>
      )}
      {picking && (
        <View style={ui.disclosure}>
          <T kind="label">{w('pickHint')}</T>
          <Btn kind="quiet" onPress={() => setPicking(false)}>
            {w('cancel')}
          </Btn>
        </View>
      )}
      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: 'flex-start',
          gap: 16,
        }}
      >
        <View style={{ width: wide ? '61%' : '100%', gap: 12 }}>
          <CityMap
            language={language}
            selected={selected.id}
            stopIds={ids}
            visibleIds={matches.map((v) => v.id)}
            visitedIds={visited}
            onSelect={focusMarker}
            mapPlaces={basePlaces}
            focus={focus}
            pickLabel={w('pickHint')}
            onMapPoint={
              !picking
                ? undefined
                : (p) => {
                    if (
                      !Number.isFinite(p.lat) ||
                      !Number.isFinite(p.lng) ||
                      p.lat < 50.95 ||
                      p.lat > 51.3 ||
                      p.lng < 71.15 ||
                      p.lng > 71.8
                    ) {
                      setError(w('invalidOrigin'));
                      setPicking(false);
                      setSheet(!wide);
                      return;
                    }
                    chooseOrigin(p);
                  }
            }
          />
          <T kind="small">{w('method')}</T>
          <Card>
            <View style={{ gap: 5 }}>
              <T kind="small">{selected.tags.map(tag).join(' · ')}</T>
              <Text accessibilityRole="header" style={ui.name}>
                {selected.name[language]}
              </Text>
              <T>{selected.address}</T>
              <T kind="label">
                {w('hours')} · {detailHours}
              </T>
              {selected.hours?.lastAdmission != null && (
                <T kind="small">
                  {w('lastAdmission')} ·{' '}
                  {formatTime(selected.hours.lastAdmission)}
                </T>
              )}
              <T kind="small">
                {w('duration')} · {selected.typical_visit_minutes}{' '}
                {w('minutes')} · {w('checked')} {selected.verified_on}
              </T>
            </View>
            {!!storyOf(selected.id) && (
              <View style={{ gap: 6 }}>
                <Text style={{ fontFamily: serif, fontSize: 17, lineHeight: 24, color: c.ink }}>
                  {storyOf(selected.id)!.short[language]}
                </Text>
                <T>{storyOf(selected.id)!.story[language]}</T>
                <T kind="small">{storyNote[language]}</T>
              </View>
            )}
            <View style={shared.wrap}>
              <Btn
                kind="secondary"
                onPress={() =>
                  chooseOrigin({
                    id: selected.id,
                    lat: selected.lat,
                    lng: selected.lng,
                  })
                }
              >
                {w('here')}
              </Btn>
              {selected.access_type === 'ticketed_session' && (
                <Btn
                  kind="secondary"
                  onPress={() => {
                    setForm((old) => ({
                      ...old,
                      sessionId: selected.id,
                      sessionDate: old.date,
                    }));
                    setTab('plan');
                    setSheet(!wide);
                  }}
                >
                  {w('addSession')}
                </Btn>
              )}
              <Btn kind="quiet" onPress={() => openGuide('city')}>
                {w('guide')}
              </Btn>
            </View>
            {(selected.ticket.kind !== 'unknown' || selected.ticket.where) && (
              <T kind="small">
                {[
                  selected.ticket.kind !== 'unknown' &&
                    w('cost') + ' · ' + w(selected.ticket.kind),
                  selected.ticket.price,
                  selected.ticket.where &&
                    w('where') + ' · ' + sale(selected.ticket.where),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </T>
            )}
            <View style={shared.wrap}>
              {selected.sources.map((s, i) => (
                <Text
                  accessibilityRole="link"
                  key={s.url + i}
                  style={ui.link}
                  onPress={() => open(s.url)}
                >
                  {w('source')} · {org(s.url)} ↗
                </Text>
              ))}
              {selected.ticket.url && (
                <Text
                  accessibilityRole="link"
                  onPress={() => open(selected.ticket.url!)}
                  style={ui.link}
                >
                  {w('buy')} ↗
                </Text>
              )}
            </View>
          </Card>
        </View>
        {wide && <Card style={{ flex: 1, minWidth: 0 }}>{pane}</Card>}
      </View>
      <Card>
        <Text accessibilityRole="header" style={ui.name}>
          {w('places')} · {catalog.length}
        </Text>
        <Field
          title={w('search')}
          placeholder={w('searchHint')}
          value={query}
          onChangeText={setQuery}
        />
        {!matches.length && <Notice>{w('notFound')}</Notice>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {matches.slice(0, query || showAll ? undefined : 6).map((v) => (
            <Pressable
              key={v.id}
              accessibilityRole="button"
              accessibilityState={{ selected: v.id === selected.id }}
              onPress={() => {
                pick(v.id, true);
              }}
              style={[
                ui.tile,
                {
                  width: wide ? '31.5%' : '100%',
                  backgroundColor: v.id === selected.id ? c.mint : c.paper,
                },
              ]}
            >
              <T kind="label">{v.name[language]}</T>
              <T kind="small">{v.address}</T>
            </Pressable>
          ))}
        </View>
        {!query && matches.length > 6 && (
          <Btn kind="quiet" onPress={() => setShowAll(!showAll)}>
            {w(showAll ? 'less' : 'seeAll')}
          </Btn>
        )}
      </Card>
      <Btn kind="quiet" onPress={() => router.push('/explore')}>
        {w('flexible')}
      </Btn>
      </View>
    </Shell>
  );
  const showSheet = !wide && sheet;
  const layer = showSheet && (
    <SettingsLayer title={w('title')} closeLabel={w('close')} onClose={closeSheet}>{pane}</SettingsLayer>
  );
  if (Platform.OS === 'android') {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }} importantForAccessibility={showSheet ? 'no-hide-descendants' : 'auto'}>{page}</View>
        {layer}
      </View>
    );
  }
  return <>{page}{layer}</>;
}
const ui = StyleSheet.create({
  name: { fontSize: 26, lineHeight: 32, fontFamily: serif, color: c.ink },
  note: { backgroundColor: c.soft, padding: 14, borderRadius: 12, gap: 7 },
  disclosure: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: c.canopy,
    padding: 15,
    borderRadius: 12,
    gap: 10,
  },
  muted: { color: c.headerMuted, fontSize: 14 },
  number: { color: c.headerInk, fontWeight: '700', fontSize: 24 },
  stop: {
    borderTopWidth: 1,
    borderTopColor: c.border,
    flexDirection: 'row',
    gap: 11,
    paddingVertical: 10,
  },
  sequence: {
    width: 26,
    height: 26,
    textAlign: 'center',
    lineHeight: 26,
    color: 'white',
    backgroundColor: c.green,
    borderRadius: 13,
    fontWeight: '700',
  },
  tile: {
    padding: 13,
    borderColor: c.border,
    borderWidth: 1,
    borderRadius: 11,
    gap: 5,
  },
  link: {
    color: c.green,
    textDecorationLine: 'underline',
    paddingVertical: 8,
    fontSize: 14,
  },
  modal: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(9,34,30,.42)',
  },
  sheet: {
    backgroundColor: c.panel,
    maxHeight: '87%',
    marginTop: 36,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
});
