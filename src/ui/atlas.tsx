import { LocalizedText as Text, useLocale } from '../i18n';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, PanResponder, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { Dataset, Result, HistoryEntry } from '../domain/types';
import { formatTime } from '../domain';
import { Scene } from './quarter/Scene';
import { serif } from './tokens';

interface AtlasProps {
  openRequest?: number;
  data: Dataset;
  result: Result;
  history: HistoryEntry[];
}
const ink = '#183F35',
  paper = '#FFF8E9',
  border = '#D6C9AF';
function Control({ text, label, action }: { text: string; label?: string; action: () => void }) {
  const { t } = useLocale();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(label ?? text)}
      onPress={action}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 9,
        backgroundColor: pressed ? '#DFDCC4' : 'transparent',
      })}
    >
      <Text style={{ color: ink, fontSize: 14, fontWeight: '700' }}>{text}</Text>
    </Pressable>
  );
}
export function Atlas({ data, result, history, openRequest = 0 }: AtlasProps) {
  const { t } = useLocale();
  const router = useRouter(),
    window = useWindowDimensions();
  const [width, setWidth] = useState(400),
    [step, setStep] = useState(0),
    [expanded, setExpanded] = useState(false);
  useEffect(() => { if (openRequest) setExpanded(true); }, [openRequest]);
  const rotate = useCallback((delta: number) => setStep((n) => (n + delta + 12) % 12), []);
  // Commit a single explicit camera change after the drag. No inertia or auto-orbit;
  // all interactions have the same motion-free equivalent on keyboard and screen readers.
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 28 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
        onPanResponderRelease: (_e, g) => {
          if (Math.abs(g.dx) > 22) rotate(g.dx > 0 ? 1 : -1);
        },
      }),
    [rotate],
  );
  const open = useCallback(
    (id: string) => {
      if (id === 'S') return;
      setExpanded(false);
      router.push({ pathname: '/venues', params: { id } });
    },
    [router],
  );
  const viewWidth = expanded ? Math.max(260, window.width - 16) : width;
  const portrait = expanded && window.width < 640 && window.height > window.width;
  const viewHeight = expanded
    ? portrait
      ? Math.round(viewWidth * 0.83)
      : Math.max(160, window.height - 184)
    : Math.round(
        viewWidth < 440
          ? Math.max(240, viewWidth * 0.71)
          : Math.min(500, viewWidth * (viewWidth < 640 ? 0.58 : 0.5)),
      );
  const route = ['S', ...history.map((s) => s.id), ...result.stops.map((s) => s.id)];
  const current = history.at(-1)?.id ?? 'S';
  const label = result.ticketIssue
    ? `Сеанс ${data.ticket.venueId} недостижим. Прибытие ${formatTime(result.ticketIssue.arrival)}`
    : history.length
      ? `Сейчас в ${current}`
      : '';
  function render(full: boolean) {
    const w = full ? viewWidth : width;
    return (
      <View
        style={{
          width: '100%',
          borderRadius: full ? 0 : 20,
          overflow: 'hidden',
          borderWidth: full ? 0 : 1,
          borderColor: border,
          backgroundColor: paper,
        }}
      >
        <View
          style={{
            paddingHorizontal: w < 410 ? 12 : 20,
            paddingTop: 7,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <View style={{ flex: 1, paddingVertical: 4 }}>
            <Text style={{ fontSize: w < 480 ? 23 : 30, color: ink, fontFamily: serif }}>
              Культурный квартал
            </Text>
            <Text style={{ fontSize: 12, lineHeight: 17, color: '#5C614D' }}>Учебный макет · Астана</Text>
          </View>
          <Control
            text={full ? 'Свернуть' : 'Развернуть'}
            label={full ? 'Свернуть макет' : 'Развернуть макет на весь экран'}
            action={() => setExpanded(!full)}
          />
        </View>
        <View {...pan.panHandlers}>
          <Scene
            data={data}
            result={result}
            history={history}
            angle={((27 + step * 30) * Math.PI) / 180}
            width={w}
            height={viewHeight}
            open={open}
          />
        </View>
        <View
          style={{
            borderTopWidth: 1,
            borderColor: border,
            paddingHorizontal: w < 440 ? 9 : 18,
            paddingVertical: 3,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 5,
            flexWrap: 'wrap',
          }}
        >
          <View style={{ paddingVertical: 4, flexShrink: 1 }}>
            <Text style={{ fontWeight: '700', fontSize: 14, color: ink }}>
              {route.length > 1 ? 'Маршрут ' + route.join(' → ') : 'Старт S'}
            </Text>
            {!!label && (
              <Text style={{ fontSize: 12, color: result.ticketIssue ? '#843E26' : '#4C6355', marginTop: 2 }}>
                {label}
              </Text>
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 1 }}>
            <Control text="↶ Влево" label="Повернуть макет влево" action={() => rotate(-1)} />
            <Control text="Вправо ↷" label="Повернуть макет вправо" action={() => rotate(1)} />
          </View>
        </View>
        {full && portrait && (
          <View
            style={{
              paddingHorizontal: 15,
              paddingTop: 8,
              paddingBottom: 18,
              borderTopWidth: 1,
              borderColor: border,
            }}
          >
            <Text style={{ fontFamily: serif, fontSize: 23, color: ink, marginVertical: 7 }}>
              Площадки квартала
            </Text>
            {data.venues.map((v) => {
              const stop = result.stops.find((s) => s.id === v.id),
                past = history.find((s) => s.id === v.id);
              const time = past
                ? 'Посещена · ' + formatTime(past.actualExit)
                : stop
                  ? formatTime(stop.start) + '–' + formatTime(stop.end)
                  : !v.available
                    ? 'Недоступна'
                    : v.id === data.ticket.venueId && result.ticketIssue
                      ? 'Сеанс недостижим'
                      : v.theme;
              return (
                <Pressable
                  key={v.id}
                  accessibilityRole="button"
                  accessibilityLabel={t('Открыть карточку ' + v.name)}
                  onPress={() => open(v.id)}
                  style={({ pressed }) => ({
                    minHeight: 46,
                    borderTopWidth: 1,
                    borderColor: border,
                    paddingVertical: 6,
                    gap: 8,
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: pressed ? '#E7DDC5' : paper,
                  })}
                >
                  <Text style={{ fontWeight: '800', color: ink, fontSize: 17, minWidth: 16 }}>{v.id}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, color: ink, fontWeight: '600' }}>{v.name}</Text>
                    <Text style={{ fontSize: 12, color: '#5D614F' }}>{time}</Text>
                  </View>
                  <Text style={{ fontSize: 20, color: ink }}>›</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    );
  }
  return (
    <>
      <View
        onLayout={(e) => {
          const w = Math.floor(e.nativeEvent.layout.width) - 2;
          if (w > 80) setWidth(w);
        }}
      >
        {expanded ? <View style={{ minHeight: 220 }} /> : render(false)}
      </View>
      <Modal
        visible={expanded}
        onRequestClose={() => setExpanded(false)}
        animationType="none"
        presentationStyle="fullScreen"
      >
        <SafeAreaView style={{ flex: 1, paddingHorizontal: 8, backgroundColor: paper }}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: portrait ? 'flex-start' : 'center' }}
            keyboardShouldPersistTaps="handled"
          >
            {expanded && render(true)}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}
