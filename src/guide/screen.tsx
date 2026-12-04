import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { solve, formatTime } from '../domain';
import { useWalk } from '../state/context';
import { fromPreset } from '../state/model';
import { Btn, Card, Notice, PageTitle, T } from '../ui/atoms';
import { Shell, Columns } from '../ui/shell';
import { colors, serif } from '../ui/tokens';
import { guideFacts } from './facts';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}
const service = 'https://mura-se-sila.vercel.app/api/guide';
const options = [
  'Почему такой порядок посещений?',
  'Где расходуется время?',
  'Что изменится при опоздании на сеанс?',
];

export function Guide() {
  const store = useWalk();
  const router = useRouter();
  const { example } = useLocalSearchParams<{ example?: string }>();
  const sample = useMemo(
    () => (example === 'ticket-late' ? fromPreset('ticket-late') : null),
    [example],
  );
  const walk = sample || store.w;
  const result = useMemo(
    () =>
      sample ? solve(sample.data, sample.params, sample.history) : store.result,
    [sample, store.result],
  );
  const facts = useMemo(() => guideFacts(walk, result), [walk, result]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    pending.current?.abort();
    pending.current = null;
    setMessages([]);
    setStatus('');
    setBusy(false);
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [facts]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || question.length > 650 || pending.current) return;
    Keyboard.dismiss();
    const thread: Message[] = [
      ...messages,
      { role: 'user', content: question },
    ];
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setStatus('');
    setInput(question);
    const timeout = setTimeout(() => controller.abort(), 44000);
    try {
      const response = await fetch(service, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facts,
          messages: thread
            .slice(-7)
            .map((m) => ({ ...m, content: m.content.slice(0, 1800) })),
        }),
        signal: controller.signal,
      });
      const body = await response.json();
      if (!response.ok || typeof body.answer !== 'string')
        throw new Error(body.error || 'Сервис временно недоступен.');
      if (pending.current !== controller) return;
      setMessages([...thread, { role: 'assistant', content: body.answer }]);
      setInput('');
    } catch (err) {
      if (pending.current !== controller) return;
      const offline =
        Platform.OS === 'web' &&
        typeof navigator !== 'undefined' &&
        navigator.onLine === false;
      const message = err instanceof Error ? err.message : '';
      setStatus(
        offline
          ? 'Для ИИ-гида нужен интернет. Вопрос сохранён в поле ввода.'
          : /fetch|network|abort|json|load failed/i.test(message)
            ? 'Не удалось связаться с ИИ-гидом. Вопрос можно отправить повторно.'
            : message,
      );
    } finally {
      clearTimeout(timeout);
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const ids = [
    ...walk.history.map((s) => s.id),
    ...result.stops.map((s) => s.id),
  ];
  return (
    <Shell>
      <PageTitle title="Гид Mura" sub="Спросите, как устроена ваша прогулка." />
      <Columns
        left={
          <Card>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}
            >
              <Image
                source={require('../../assets/brand/mura-icon.png')}
                style={{ width: 46, height: 46, borderRadius: 13 }}
              />
              <View style={{ flex: 1 }}>
                <T kind="heading">Обсудить маршрут</T>
                <T kind="small">ИИ-гид · онлайн</T>
              </View>
            </View>
            {!messages.length && (
              <View style={{ gap: 8 }}>
                {options.map((q) => (
                  <Pressable
                    key={q}
                    accessibilityRole="button"
                    accessibilityLabel={q}
                    disabled={busy}
                    onPress={() => send(q)}
                    style={({ pressed }) => ({
                      minHeight: 45,
                      paddingHorizontal: 15,
                      paddingVertical: 11,
                      backgroundColor: pressed ? colors.mint : colors.soft,
                      borderRadius: 12,
                    })}
                  >
                    <Text style={{ fontSize: 16, color: colors.green }}>
                      {q}　↗
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            <View accessibilityLiveRegion="polite" style={{ gap: 14 }}>
              {messages.slice(-8).map((m, i) => (
                <View
                  key={i}
                  style={{
                    gap: 5,
                    backgroundColor:
                      m.role === 'user' ? colors.soft : colors.mint,
                    padding: 15,
                    borderRadius: 12,
                  }}
                >
                  <T kind="label">{m.role === 'user' ? 'Вы' : 'Гид Mura'}</T>
                  <Text
                    selectable
                    style={{ fontSize: 17, lineHeight: 25, color: colors.ink }}
                  >
                    {m.content}
                  </Text>
                </View>
              ))}
            </View>
            {busy && <T>Гид читает расписание…</T>}
            {!!status && <Notice error>{status}</Notice>}
            <View style={{ gap: 7 }}>
              <T kind="label">Ваш вопрос</T>
              <TextInput
                value={input}
                onChangeText={setInput}
                editable={!busy}
                multiline
                maxLength={650}
                placeholder="Почему первым идёт аудиоархив?"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Ваш вопрос"
                style={{
                  fontSize: 17,
                  lineHeight: 23,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 13,
                  minHeight: 75,
                  textAlignVertical: 'top',
                  color: colors.ink,
                  backgroundColor: colors.panel,
                }}
              />
            </View>
            <Btn disabled={busy || !input.trim()} onPress={() => send(input)}>
              {busy ? 'Готовит ответ…' : 'Отправить вопрос'}
            </Btn>
            <T kind="small">
              При отправке вопрос, последние реплики и учебное расписание
              передаются модели Gemini (Google). Ответ модели может содержать
              ошибку.
            </T>
          </Card>
        }
        right={
          <Card style={{ backgroundColor: colors.mint }}>
            <T kind="label">{sample ? 'Пример с билетом' : 'Ваша прогулка'}</T>
            <Text
              style={{ fontFamily: serif, fontSize: 37, color: colors.green }}
            >
              {ids.length ? ['S', ...ids].join(' → ') : 'Старт из S'}
            </Text>
            <T>
              Начало {formatTime(walk.params.start)} · бюджет{' '}
              {walk.params.budget} мин · {walk.params.interest}
            </T>
            {!!result.ticketIssue && (
              <Notice error>{result.ticketIssue.reason}</Notice>
            )}
            <T>
              {walk.history.length
                ? `Завершено посещений: ${walk.history.length}. `
                : ''}
              Исходный лимит{' '}
              {formatTime(walk.params.start + walk.params.budget)}.
            </T>
            <Btn
              kind="secondary"
              onPress={() => router.navigate(sample ? '/late-demo' : '/route')}
            >
              Открыть расчёт
            </Btn>
          </Card>
        }
      />
    </Shell>
  );
}
