import { ru } from './ru';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePathname, useRouter } from 'expo-router';
import { useWalk } from '../state/context';
import { brand, colors as c, frame, serif } from './tokens';
import { Icon } from './icons';
import { Notice } from './atoms';

const nav = [
  { name: ru.nav.plan, path: '/', icon: 'plan' },
  { name: ru.nav.route, path: '/route', icon: 'route' },
  { name: ru.nav.venues, path: '/venues', icon: 'venues' },
  { name: ru.nav.guide, path: '/guide', icon: 'guide' },
  { name: ru.nav.demo, path: '/demo', icon: 'data' },
] as const;
function Nav({ large }: { large: boolean }) {
  const pathname = usePathname(),
    router = useRouter();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: large ? 4 : 0,
      }}
    >
      {nav.map((item) => {
        const active =
          pathname === item.path ||
          (item.path === '/route' && pathname === '/walk') ||
          (item.path === '/demo' && pathname === '/late-demo');
        const fg = large
          ? active
            ? c.canopy
            : c.headerInk
          : active
            ? c.green
            : c.muted;
        return (
          <Pressable
            key={item.path}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.name}
            onPress={() => router.navigate(item.path)}
            style={({ pressed }) => ({
              flexDirection: large ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: large ? 8 : 3,
              flex: large ? undefined : 1,
              paddingHorizontal: large ? 15 : 0,
              minHeight: large ? 45 : 55,
              borderRadius: large ? 25 : 6,
              backgroundColor: large && active ? c.paper : 'transparent',
              opacity: pressed ? 0.72 : 1,
            })}
          >
            <Icon name={item.icon} size={large ? 18 : 20} color={fg} />
            <Text
              style={{
                fontSize: large ? 16 : 11,
                color: fg,
                fontWeight: active ? '700' : '500',
              }}
            >
              {item.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
export function Shell({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const { width } = useWindowDimensions(),
    { ready, storageError } = useWalk(),
    router = useRouter();
  // Export and hydration share the compact header until local state is ready.
  const large = ready && width >= frame.tablet,
    showCity = ready && width >= 1130;
  const inset = large ? (width >= 1600 ? 58 : width >= 1180 ? 42 : 24) : 16;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <KeyboardAvoidingView
        // Android's edge-to-edge window can stay full-height with the IME open.
        // React Native subtracts only the overlap with this measured container.
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
        style={{ flex: 1 }}
      >
        <View
          style={{
            backgroundColor: c.canopy,
            borderBottomWidth: 2,
            borderBottomColor: c.gold,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: frame.maximum,
              alignSelf: 'center',
              paddingHorizontal: inset,
              paddingVertical: large ? 12 : 7,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mura, план прогулки"
              onPress={() => router.navigate('/')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: large ? 12 : 8,
              }}
            >
              <Image
                source={require('../../assets/brand/mura-icon.png')}
                style={{
                  width: large ? 48 : 36,
                  height: large ? 48 : 36,
                  borderRadius: large ? 12 : 9,
                  borderWidth: 1,
                  borderColor: '#659483',
                }}
              />
              <View>
                <Text
                  style={{
                    fontFamily: serif,
                    color: c.headerInk,
                    fontSize: large ? 37 : 26,
                    letterSpacing: -1.1,
                    lineHeight: large ? 39 : 27,
                  }}
                >
                  {brand.name}
                </Text>
                <Text
                  style={{ fontSize: large ? 13 : 10, color: c.headerMuted }}
                >
                  {brand.subtitle}
                </Text>
              </View>
            </Pressable>
            {large && <Nav large />}
            {(showCity || !large) && (
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Icon name="pin" size={large ? 17 : 14} color={c.gold} />
                <Text style={{ color: c.headerInk, fontSize: large ? 16 : 13 }}>
                  {ru.nav.city}
                </Text>
                {showCity && (
                  <Text style={{ color: c.headerMuted, fontSize: 13 }}>
                    UTC+5
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>
        {ready ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={{
              alignItems: 'center',
              paddingBottom: large ? 44 : 20,
            }}
          >
            <View
              style={{
                width: '100%',
                maxWidth: frame.maximum,
                paddingHorizontal: inset,
                paddingTop: large ? 27 : 16,
                gap: large ? 20 : 15,
              }}
            >
              {!!storageError && <Notice error>{storageError}</Notice>}
              {children}
            </View>
          </ScrollView>
        ) : (
          <ActivityIndicator color={c.green} style={{ flex: 1 }} />
        )}
        {!large && (
          <View
            style={{
              backgroundColor: c.panel,
              borderTopColor: c.border,
              borderTopWidth: 1,
            }}
          >
            {action && ready && (
              <View
                style={{
                  paddingTop: 7,
                  paddingBottom: 2,
                  paddingHorizontal: 16,
                }}
              >
                {action}
              </View>
            )}
            <Nav large={false} />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export const useWide = () => useWindowDimensions().width >= frame.tablet;
export function Columns({
  left,
  right,
  ratio = 1.13,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  ratio?: number;
}) {
  const wide = useWide();
  return (
    <View
      style={{
        flexDirection: wide ? 'row' : 'column',
        gap: wide ? 24 : 14,
        alignItems: 'stretch',
      }}
    >
      <View style={{ flex: wide ? ratio : undefined, minWidth: 0, gap: 16 }}>
        {left}
      </View>
      <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: 16 }}>
        {right}
      </View>
    </View>
  );
}
