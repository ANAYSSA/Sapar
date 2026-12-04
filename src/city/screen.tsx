import React, { useState } from 'react';
import {
  Keyboard,
  Linking,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocale } from '../i18n';
import { useGuide } from '../guide/provider';
import { Shell } from '../ui/shell';
import { colors as c, serif } from '../ui/tokens';
import { CityMap } from './Map';
import { cityCopy } from './copy';
import {
  directions,
  distance,
  kilometer,
  leg,
  recommendRemaining,
  arrive,
  walkingMinutes,
  type Theme,
} from './model';
import { setCity, useCitySelection } from './store';

function Button({
  label,
  onPress,
  primary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 24,
        paddingVertical: 10,
        paddingHorizontal: 16,
        minHeight: 44,
        borderWidth: 1,
        borderColor: primary ? c.green : c.border,
        opacity: disabled ? 0.55 : pressed ? 0.73 : 1,
        backgroundColor: primary ? c.green : '#FFFCF3',
      })}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: '700',
          color: primary ? '#FFF9EA' : c.green,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
const subtitle = { color: c.muted, fontSize: 15, lineHeight: 21 };
function heading(text: string) {
  return (
    <Text
      accessibilityRole="header"
      style={{ fontFamily: serif, fontSize: 27, lineHeight: 34, color: c.ink }}
    >
      {text}
    </Text>
  );
}
export default function CityScreen() {
  const { language } = useLocale(),
    C = cityCopy(language),
    { openGuide } = useGuide();
  const state = useCitySelection(),
    { selected, stops, places, stopIds, theme } = state;
  const [search, setSearch] = useState(''),
    [error, setError] = useState(''),
    [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const [section, setSection] = useState<'mapTab' | 'routeTab' | 'placesTab'>(
    'mapTab',
  );
  const wide = useWindowDimensions().width >= 970;
  const name = selected.name[language],
    isStart = stopIds[0] === selected.id,
    inRoute = stopIds.includes(selected.id);
  const visited = state.visitedIds,
    current = visited.at(-1),
    next = stops[visited.length],
    done = !!current && !next;
  const filtered = places.filter(
    (v) =>
      (theme === 'all' || v.category === theme) &&
      Object.values(v.name).some((name) =>
        name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
      ),
  );
  function select(id: string, center = false) {
    setCity({ ...state, selectedId: id });
    if (center) {
      Keyboard.dismiss();
      setSection('mapTab');
      setFocus((old) => ({ id, n: (old?.n ?? 0) + 1 }));
    }
  }
  function open(url: string) {
    setError('');
    void Linking.openURL(url).catch(() => setError(C.mapError));
  }
  function pill(value: Theme) {
    const active = value === theme;
    return (
      <Pressable
        key={value}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => setCity({ ...state, theme: value })}
        style={({ pressed }) => ({
          paddingHorizontal: 12,
          paddingVertical: 8,
          minHeight: 39,
          justifyContent: 'center',
          borderRadius: 20,
          borderWidth: 1,
          borderColor: active ? c.green : c.border,
          backgroundColor: active ? c.green : pressed ? c.mint : '#FFFDF6',
        })}
      >
        <Text
          style={{
            fontWeight: '600',
            color: active ? '#FFF9EA' : c.muted,
            fontSize: 13,
          }}
        >
          {C[value]}
        </Text>
      </Pressable>
    );
  }
  return (
    <Shell>
      {state.storageIssue && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={{
            color: c.error,
            backgroundColor: c.errorBg,
            padding: 12,
            borderRadius: 10,
            fontSize: 15,
          }}
        >
          {state.storageIssue === 'read' ? C.readIssue : C.writeIssue}
        </Text>
      )}
      <View style={{ gap: 4 }}>
        <Text
          style={{
            fontSize: 12,
            fontWeight: '800',
            letterSpacing: 2,
            color: c.brass,
          }}
        >
          {C.over}
        </Text>
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: serif,
            fontSize: wide ? 52 : 36,
            lineHeight: wide ? 58 : 43,
            color: c.ink,
          }}
        >
          {C.title}
        </Text>
        <Text style={subtitle}>{C.intro}</Text>
      </View>
      {!wide && (
        <View
          accessibilityRole="tablist"
          accessibilityLabel={C.title}
          style={{
            flexDirection: 'row',
            backgroundColor: '#E8EDE1',
            borderRadius: 24,
            padding: 3,
          }}
        >
          {(['mapTab', 'routeTab', 'placesTab'] as const).map((tab) => (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityLabel={C[tab]}
              accessibilityState={{ selected: section === tab }}
              onPress={() => {
                Keyboard.dismiss();
                setSection(tab);
              }}
              style={{
                flex: 1,
                minHeight: 42,
                borderRadius: 21,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: section === tab ? c.green : 'transparent',
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '700',
                  color: section === tab ? '#FFF7E9' : c.green,
                }}
              >
                {C[tab]}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      <View
        style={{
          display: !wide && section === 'placesTab' ? 'none' : 'flex',
          flexDirection: wide ? 'row' : 'column',
          gap: wide ? 22 : 16,
          alignItems: 'flex-start',
        }}
      >
        <View
          style={{
            display: wide || section === 'mapTab' ? 'flex' : 'none',
            width: wide ? undefined : '100%',
            flex: wide ? 1.85 : undefined,
            minWidth: 0,
            gap: 14,
          }}
        >
          <View
            style={{
              borderRadius: 20,
              borderWidth: 1,
              borderColor: '#CED2BC',
              overflow: 'hidden',
              backgroundColor: '#FFFCF3',
            }}
          >
            <CityMap
              language={language}
              selected={state.selectedId}
              stopIds={stopIds}
              visitedIds={visited}
              visibleIds={filtered.map((v) => v.id)}
              onSelect={(id) => select(id)}
              focus={focus}
            />
            <View style={{ padding: wide ? 20 : 15, gap: 8 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  letterSpacing: 0.8,
                  color: c.brass,
                }}
              >
                {C.selected} · {C[selected.category]}
              </Text>
              {heading(name)}
              <Text style={subtitle}>{selected.description[language]}</Text>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 4,
                }}
              >
                {!isStart && !visited.includes(selected.id) && (
                  <Button
                    label={inRoute ? C.remove : C.add}
                    primary={!inRoute}
                    onPress={() =>
                      setCity({
                        ...state,
                        stopIds: inRoute
                          ? stopIds.filter((id) => id !== selected.id)
                          : [...stopIds, selected.id],
                      })
                    }
                  />
                )}
                {!isStart && !visited.length && (
                  <Button
                    label={C.makeStart}
                    onPress={() =>
                      setCity({
                        ...state,
                        stopIds: [
                          selected.id,
                          ...stopIds.filter((id) => id !== selected.id),
                        ],
                      })
                    }
                  />
                )}
                <Button label={C.guide} onPress={() => openGuide('city')} />
                <Button
                  label={C.source + ' ↗'}
                  onPress={() => open(selected.sourceUrl)}
                />
              </View>
              <Text style={{ color: c.muted, fontSize: 13, lineHeight: 18 }}>
                {C.hours}
              </Text>
            </View>
          </View>
        </View>
        <View
          style={{
            display: wide || section === 'routeTab' ? 'flex' : 'none',
            flex: wide ? 1 : undefined,
            width: wide ? undefined : '100%',
            minWidth: 0,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: c.border,
            backgroundColor: '#FFFDF5',
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              backgroundColor: '#124E48',
              paddingHorizontal: 20,
              paddingTop: 18,
              paddingBottom: 16,
              gap: 7,
            }}
          >
            <Text
              accessibilityRole="header"
              style={{
                fontFamily: serif,
                color: '#FFF6E3',
                fontSize: 29,
                lineHeight: 36,
              }}
            >
              {C.route}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'baseline',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <Text
                style={{
                  fontSize: 30,
                  lineHeight: 35,
                  color: '#F0CF91',
                  fontWeight: '600',
                }}
              >
                {kilometer(distance(stopIds), language)}
              </Text>
              <Text style={{ color: '#E1EEE1', fontSize: 14 }}>
                {walkingMinutes(distance(stopIds))} {C.min} · {C.stops} ·{' '}
                {stopIds.length}
              </Text>
            </View>
          </View>
          <View style={{ padding: 18, gap: 13 }}>
            {!current && stopIds.length >= 2 && (
              <Button
                primary
                label={C.go}
                onPress={() => setCity(arrive(state))}
              />
            )}
            {!!current && (
              <View
                style={{
                  padding: 13,
                  gap: 7,
                  backgroundColor: '#E7EFDE',
                  borderRadius: 13,
                }}
              >
                <Text
                  style={{ color: c.green, fontSize: 15, fontWeight: '700' }}
                >
                  {done
                    ? C.done
                    : C.current +
                      ' · ' +
                      stops[visited.length - 1].name[language]}
                </Text>
                {next && (
                  <>
                    <Text style={{ color: c.ink, fontSize: 15 }}>
                      {C.next} · {next.name[language]}
                    </Text>
                    <Text style={{ fontSize: 13, color: c.muted }}>
                      {kilometer(leg(current, next.id).meters, language)} ·{' '}
                      {walkingMinutes(leg(current, next.id).meters)} {C.min}
                    </Text>
                    <Button
                      primary
                      label={C.arrived}
                      onPress={() => setCity(arrive(state))}
                    />
                    <Button
                      label={C.navigation + ' ↗'}
                      onPress={() => open(directions([current, next.id]))}
                    />
                  </>
                )}
                {done && (
                  <Button
                    label={C.newWalk}
                    onPress={() =>
                      setCity({
                        ...state,
                        stopIds: [current],
                        visitedIds: [],
                        selectedId: current,
                      })
                    }
                  />
                )}
              </View>
            )}
            <View style={{ gap: 1 }}>
              {stops.map((v, i) => (
                <View key={v.id} style={{ gap: 1 }}>
                  {i > 0 && (
                    <Text
                      style={{
                        marginLeft: 12,
                        paddingLeft: 18,
                        borderLeftWidth: 1,
                        borderColor: '#9BAE9F',
                        fontSize: 12,
                        color: c.muted,
                        paddingVertical: 4,
                      }}
                    >
                      {kilometer(leg(stopIds[i - 1], v.id).meters, language)} ·{' '}
                      {C.walk.toLocaleLowerCase()}
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => select(v.id, true)}
                    style={{
                      minHeight: 38,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: i === 0 ? c.green : '#E4ECDA',
                        width: 27,
                        height: 27,
                        borderRadius: 14,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text
                        style={{
                          color: i === 0 ? '#FFF7E9' : c.green,
                          fontSize: 13,
                          fontWeight: '800',
                        }}
                      >
                        {i === 0 ? 'S' : i + 1}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: c.ink,
                        flex: 1,
                        fontWeight: '600',
                        fontSize: 15,
                      }}
                    >
                      {v.name[language]}
                      {visited.includes(v.id)
                        ? ' · ' + C.visited
                        : i === 0
                          ? ' · ' + C.start
                          : ''}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: 13, lineHeight: 18, color: c.muted }}>
              {stopIds.length === 1 ? C.noLegs : C.method + ' ' + C.speed}
            </Text>
            {stopIds.length > 1 &&
              (stopIds.length <= 5 ? (
                <Button
                  label={C.directions + ' ↗'}
                  onPress={() => open(directions(stopIds))}
                />
              ) : (
                stopIds
                  .slice(1)
                  .map((id, i) => (
                    <Button
                      key={id}
                      label={C.directionsLeg + ' ' + (i + 1) + ' ↗'}
                      onPress={() => open(directions([stopIds[i], id]))}
                    />
                  ))
              ))}
            <View style={{ height: 1, backgroundColor: c.border }} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: c.ink }}>
              {C.theme}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {(['all', 'architecture', 'music', 'museum'] as const).map(pill)}
            </View>
            <Text style={{ fontSize: 13, color: c.muted, lineHeight: 18 }}>
              {C.recHelp}
            </Text>
            <Button
              label={C.recommend}
              primary
              onPress={() => {
                setCity(recommendRemaining(state));
                setFocus(null);
              }}
            />
          </View>
        </View>
      </View>
      {error !== '' && (
        <Text accessibilityRole="alert" style={{ color: c.error }}>
          {error}
        </Text>
      )}
      <View
        style={{
          display: wide || section === 'placesTab' ? 'flex' : 'none',
          gap: 10,
        }}
      >
        {heading(C.discovery)}
        {!wide && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {(['all', 'architecture', 'music', 'museum'] as const).map(pill)}
          </View>
        )}
        <TextInput
          accessibilityLabel={C.search}
          placeholder={C.search}
          placeholderTextColor={c.muted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          style={{
            backgroundColor: '#FFFCF7',
            borderWidth: 1,
            borderColor: c.border,
            borderRadius: 13,
            minHeight: 46,
            color: c.ink,
            paddingHorizontal: 14,
            fontSize: 16,
            maxWidth: 480,
          }}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {filtered.map((v) => (
            <Pressable
              key={v.id}
              accessibilityRole="button"
              accessibilityLabel={C.selected + ' · ' + v.name[language]}
              accessibilityState={{ selected: v.id === selected.id }}
              onPress={() => select(v.id, true)}
              style={({ pressed }) => ({
                width: wide ? '32%' : '100%',
                minHeight: 70,
                borderWidth: 1,
                borderColor: v.id === selected.id ? c.green : c.border,
                borderRadius: 12,
                backgroundColor:
                  pressed || v.id === selected.id ? '#E6EEE0' : '#FFFDF5',
                padding: 12,
                gap: 4,
              })}
            >
              <Text style={{ color: c.muted, fontSize: 12, fontWeight: '600' }}>
                {C[v.category]}
                {stopIds.includes(v.id) ? ' · ' + C.status : ''}
              </Text>
              <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700' }}>
                {v.name[language]}
              </Text>
            </Pressable>
          ))}
        </View>
        {!filtered.length && <Text style={subtitle}>{C.zero}</Text>}
      </View>
    </Shell>
  );
}
