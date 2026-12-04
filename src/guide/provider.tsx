import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Keyboard, Platform, View } from 'react-native';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import { useCitySelection } from '../city/store';
import { realGuide, useRealWalk } from '../city/real-store';
import { cityGuideFacts } from '../city/model';
import { useLocale } from '../i18n';
import { formatTime, solve, selectedThemes } from '../domain';
import { useWalk } from '../state/context';
import { fromPreset, type Walk } from '../state/model';
import { requestMessages, routeContext, type Message } from './chat';
import { guideCopy, type GuideMode } from './copy';
import { guideFacts } from './facts';
import { GuideContext, useGuide } from './context';
export { useGuide } from './context';
import { GuideOverlay } from './panel';

const endpoint = 'https://mura-se-sila.vercel.app/api/guide';
type ServiceStatus = '' | 'offline' | 'retry' | 'rate';

function useSession() {
  const path = usePathname();
  const query = useGlobalSearchParams<{
    id?: string;
    example?: string;
    context?: string;
    mode?: string;
  }>();
  const { language, t } = useLocale();
  const words = guideCopy(language);
  const store = useWalk();
  const city = useCitySelection();
  const real = useRealWalk();
  const realContext =
    (path === '/city' && query.mode !== 'case') ||
    (path === '/guide' && query.context === 'real');
  const cityFacts = useMemo(
    () => (realContext ? realGuide(real, language) : null),
    [realContext, real, language],
  );
  const [demo, setDemo] = useState<Walk | null>(null);
  const [active, setActive] = useState<{
    path: string;
    mode?: GuideMode;
  } | null>(null);
  const mode =
    (active?.path === path && active.mode) ||
    routeContext(
      path,
      store.ready ? query.example : undefined,
      path === '/city' ? query.mode : store.ready ? query.context : undefined,
    );
  const [lateExample] = useState(() => fromPreset('ticket-late'));
  const walk =
    mode === 'late'
      ? path === '/late-demo' && demo
        ? demo
        : lateExample
      : store.w;
  const result = useMemo(
    () =>
      walk === store.w
        ? store.result
        : solve(walk.data, walk.params, walk.history),
    [walk, store.w, store.result],
  );
  const selectedVenue =
    store.ready && path === '/venues'
      ? walk.data.venues.find((v) => v.id === query.id)
      : undefined;
  const isCity = mode === 'city';
  const facts = useMemo(
    () =>
      isCity
        ? (cityFacts?.facts ??
          cityGuideFacts(language, city) +
            '\nVisitor’s selected cultural interest in the planner: ' +
            selectedThemes(walk.params).join(', ') +
            '. City and practice itineraries are separate.')
        : guideFacts(walk, result, selectedVenue?.id),
    [isCity, cityFacts, language, city, walk, result, selectedVenue],
  );
  const scope = words[mode];
  const selected = isCity
    ? (cityFacts?.name ?? city.selected.name[language])
    : selectedVenue
      ? t(selectedVenue.name)
      : '';
  const caption = [scope, selected].filter(Boolean).join(' · ');
  const ids = [...walk.history, ...result.stops].map((s) => s.id);
  const summary = isCity
    ? (cityFacts?.route ??
        city.stops.map((v) => v.name[language]).join(' → ')) ||
      words.noStops
    : ['S', ...ids].join(' → ') +
      '\n' +
      formatTime(walk.params.start) +
      '–' +
      formatTime(result.end) +
      ' · ' +
      words.limit +
      ' ' +
      formatTime(walk.params.start + walk.params.budget);
  const detail = isCity
    ? (cityFacts?.detail ?? city.selected.description[language])
    : result.ticketIssue
      ? t(result.ticketIssue.reason)
      : selectedVenue
        ? t(selectedVenue.description)
        : '';
  const ready =
    store.ready && (!isCity || (realContext ? real.ready : city.ready));
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ServiceStatus>('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const openGuide = useCallback(
    (wanted?: GuideMode) => setActive({ path, mode: wanted }),
    [path],
  );
  const closeGuide = useCallback(() => setActive(null), []);
  const clear = () => {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setInput('');
    setStatus('');
    setMessages([]);
  };
  useEffect(
    () => () => {
      pending.current?.abort();
      pending.current = null;
    },
    [],
  );
  useEffect(() => {
    setActive(null);
  }, [path, query.mode]);
  async function send(text: string) {
    const question = text.trim();
    if (!ready || !question || question.length > 650 || pending.current) return;
    Keyboard.dismiss();
    setInput(question);
    setStatus('');
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.onLine === false
    ) {
      setStatus('offline');
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    const timeout = setTimeout(() => controller.abort(), 44000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          mode,
          facts,
          messages: requestMessages(messages, facts, question),
        }),
        signal: controller.signal,
      });
      if (pending.current !== controller) return;
      if (!response.ok) {
        setStatus(response.status === 429 ? 'rate' : 'retry');
        return;
      }
      const data: unknown = await response.json();
      if (pending.current !== controller) return;
      if (
        !data ||
        typeof data !== 'object' ||
        !('answer' in data) ||
        typeof data.answer !== 'string' ||
        !data.answer.trim()
      ) {
        setStatus('retry');
        return;
      }
      const answer = data.answer;
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: question, facts, caption },
        { role: 'assistant', content: answer, facts, caption },
      ]);
      setInput('');
    } catch {
      if (pending.current === controller) setStatus('retry');
    } finally {
      clearTimeout(timeout);
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }
  const prompts = isCity
    ? words.cityPrompts
    : mode === 'late' || result.ticketIssue
      ? words.latePrompts
      : selectedVenue
        ? [words.venueQuestion, ...words.prompts.slice(0, 1)]
        : words.prompts;
  return {
    words,
    scope,
    caption,
    summary,
    detail,
    prompts,
    path,
    mode,
    isOpen: !!active && active.path === path && path !== '/guide',
    messages,
    input,
    setInput,
    status,
    busy,
    send,
    clear,
    ready,
    openGuide,
    closeGuide,
    setDemo,
  };
}
export type GuideSession = ReturnType<typeof useSession>;
export function GuideProvider({ children }: PropsWithChildren) {
  const session = useSession();
  return (
    <GuideContext.Provider value={session}>
      {Platform.OS === 'android' ? (
        <View
          style={{ flex: 1 }}
          importantForAccessibility={
            session.isOpen ? 'no-hide-descendants' : 'auto'
          }
        >
          {children}
        </View>
      ) : (
        children
      )}
      <GuideOverlay />
    </GuideContext.Provider>
  );
}
export function useDemoGuideWalk(walk: Walk) {
  const { setDemo } = useGuide();
  useEffect(() => {
    setDemo(walk);
    return () => setDemo(null);
  }, [walk, setDemo]);
}
