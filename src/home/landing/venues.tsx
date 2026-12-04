import React, { useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../../i18n';
import { realCopy } from '../../city/real-copy';
import { selectReal } from '../../city/real-store';
import { storyOf } from '../../city/stories';
import type { RealVenue } from '../../city/real-types';
import { serif } from '../../ui/tokens';
import { landingCopy } from './copy';
import { longDate, point, shortDate, venuesFor, filterTags, type Status } from './data';
import { Rise, useEased } from './motion';
import { Action, MiniMap, SectionHead, Txt, tone } from './ui';

const host = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
};

function StatusLine({ status }: { status: Status }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const color =
    status.kind === 'open' || status.kind === 'outdoors'
      ? tone.green
      : status.kind === 'session'
        ? tone.brass
        : status.kind === 'closed'
          ? tone.error
          : tone.muted;
  const text =
    status.kind === 'open'
      ? l.openToday + ' · ' + status.text
      : status.kind === 'outdoors'
        ? l.outdoors + ' · ' + status.text
        : status.kind === 'session'
          ? l.bySession
          : status.kind === 'closed'
            ? l.closedToday
            : l.toConfirm;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Txt style={{ fontSize: 14, fontWeight: '600', color, fontVariant: ['tabular-nums'], flexShrink: 1 }}>{text}</Txt>
    </View>
  );
}

function VenueCard({ v, status, width, open }: { v: RealVenue; status: Status; width: number; open: () => void }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const { tag } = realCopy(language);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const lift = useEased(hover || focus, 220);
  const source = v.sources[0] ? host(v.sources[0].url) : '';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={v.name[language] + ', ' + l.onMap}
      onPress={open}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={{ width, borderRadius: 18 }}
    >
      <Animated.View
        style={{
          borderRadius: 18,
          backgroundColor: tone.panel,
          borderWidth: focus ? 2 : 1,
          borderColor: hover || focus ? tone.green : tone.rule,
          overflow: 'hidden',
          transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
          boxShadow: hover ? '0px 14px 30px rgba(16,60,57,0.14)' : '0px 1px 2px rgba(16,60,57,0.05)',
        }}
      >
        <View style={{ height: 168, overflow: 'hidden', backgroundColor: '#EAE6D6' }}>
          <Animated.View
            style={{
              flex: 1,
              transform: [{ scale: lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) }],
            }}
          >
            <MiniMap center={point(v)} span={760} aspect={width / 168} highlight={v.id} />
          </Animated.View>
          <View style={{ position: 'absolute', left: 12, top: 12, flexDirection: 'row', gap: 6 }}>
            {v.tags.slice(0, 2).map((x) => (
              <View key={x} style={{ backgroundColor: 'rgba(251,248,239,0.94)', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                <Txt style={{ fontSize: 12, fontWeight: '700', color: tone.canopy }}>{tag(x)}</Txt>
              </View>
            ))}
          </View>
        </View>
        <View style={{ padding: 18, gap: 8 }}>
          <Txt numberOfLines={2} style={{ fontFamily: serif, fontSize: 23, lineHeight: 28, color: tone.ink, minHeight: 56 }}>
            {v.name[language]}
          </Txt>
          {!!storyOf(v.id) && (
            <Txt numberOfLines={2} style={{ fontSize: 14, lineHeight: 20, color: tone.ink, minHeight: 40 }}>
              {storyOf(v.id)!.short[language]}
            </Txt>
          )}
          <Txt numberOfLines={1} style={{ fontSize: 13, color: tone.muted }}>
            {v.address}
          </Txt>
          <StatusLine status={status} />
          <View style={{ height: 1, backgroundColor: tone.soft, marginVertical: 2 }} />
          <View style={{ flexDirection: width < 340 ? 'column' : 'row', justifyContent: 'space-between', alignItems: width < 340 ? 'flex-start' : 'center', gap: width < 340 ? 4 : 8 }}>
            <Txt numberOfLines={1} style={{ fontSize: 12.5, color: tone.muted, flexShrink: 1 }}>
              {l.checked} {shortDate(v.verified_on, language)}
              {source && width >= 340 ? ' · ' + source : ''}
            </Txt>
            <Txt style={{ fontSize: 13, fontWeight: '700', color: tone.green }}>{l.onMap} →</Txt>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export function Venues({ width, date }: { width: number; date: string }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const { tag } = realCopy(language);
  const router = useRouter();
  const [filter, setFilter] = useState<string | null>(null);
  const [inner, setInner] = useState(0);
  const wide = width >= 980;
  const phone = width < 700;
  const cols = inner >= 1100 ? 3 : 2;
  const gap = 20;
  const cardWidth = phone ? Math.min(310, width * 0.78) : Math.floor((inner - gap * (cols - 1)) / cols);
  const list = venuesFor(filter, date).slice(0, phone ? 6 : cols * 2);
  const open = (id: string) => {
    selectReal(id);
    router.push({ pathname: '/city', params: { mode: 'real' } });
  };
  const chips = (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {[null, ...filterTags].map((key) => {
        const on = filter === key;
        return (
          <Pressable
            key={key ?? 'all'}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => setFilter(key)}
            style={({ pressed }) => ({
              minHeight: 40,
              paddingHorizontal: 14,
              borderRadius: 99,
              justifyContent: 'center',
              backgroundColor: on ? tone.canopy : 'transparent',
              borderWidth: 1,
              borderColor: on ? tone.canopy : tone.border,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            })}
          >
            <Txt style={{ fontSize: 14, fontWeight: on ? '700' : '500', color: on ? tone.ivory : tone.ink }}>
              {key ? tag(key) : l.all}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
  return (
    <View style={{ gap: wide ? 32 : 22 }}>
      <Rise>
        <SectionHead
          eyebrow={l.venuesEyebrow + ' · ' + longDate(date, language)}
          title={l.venuesTitle}
          intro={l.venuesIntro}
          wide={wide}
          aside={
            wide ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Action variant="outline" icon="venues" onPress={() => router.push('/quarter')}>{l.miniature}</Action>
                <Action variant="outline" icon="pin" onPress={() => router.push({ pathname: '/city', params: { mode: 'real' } })}>{l.allPlaces}</Action>
              </View>
            ) : undefined
          }
        />
      </Rise>
      <Rise>{chips}</Rise>
      {phone ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardWidth + 14}
          decelerationRate="fast"
          contentContainerStyle={{ gap: 14, paddingRight: 16 }}
          style={{ marginRight: -16 }}
        >
          {list.map(({ v, status }) => (
            <VenueCard key={v.id} v={v} status={status} width={cardWidth} open={() => open(v.id)} />
          ))}
        </ScrollView>
      ) : (
        <View
          onLayout={(e) => setInner(Math.round(e.nativeEvent.layout.width))}
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}
        >
          {inner > 0 &&
            list.map(({ v, status }, i) => (
              <Rise key={(filter ?? 'all') + v.id} delay={(i % cols) * 90}>
                <VenueCard v={v} status={status} width={cardWidth} open={() => open(v.id)} />
              </Rise>
            ))}
        </View>
      )}
      {!wide && (
        <View style={{ gap: 10 }}>
          <Action variant="outline" icon="pin" onPress={() => router.push({ pathname: '/city', params: { mode: 'real' } })}>
            {l.allPlaces}
          </Action>
          <Action variant="outline" icon="venues" onPress={() => router.push('/quarter')}>
            {l.miniature}
          </Action>
        </View>
      )}
    </View>
  );
}
