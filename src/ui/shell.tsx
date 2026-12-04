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
import { brand, colors as c, serif } from './tokens';
import { Icon } from './icons';
import { Notice } from './atoms';

const nav = [
  { name: ru.nav.plan, path: '/', icon: 'plan' },
  { name: ru.nav.route, path: '/route', icon: 'route' },
  { name: ru.nav.venues, path: '/venues', icon: 'venues' },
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
        alignItems: 'stretch',
        gap: large ? 5 : 0,
        justifyContent: 'space-around',
      }}
    >
      {nav.map((item) => {
        const active =
          pathname === item.path ||
          (item.path === '/route' && pathname === '/walk');
        return (
          <Pressable
            key={item.path}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.name}
            onPress={() => router.navigate(item.path)}
            style={({ pressed }) => [
              {
                alignItems: 'center',
                justifyContent: 'center',
                flex: large ? undefined : 1,
                minHeight: large ? 44 : 56,
                paddingHorizontal: large ? 15 : 2,
                gap: large ? 8 : 3,
                borderRadius: large ? 13 : 0,
                backgroundColor: active && large ? c.mint : 'transparent',
                opacity: pressed ? 0.7 : 1,
                flexDirection: large ? 'row' : 'column',
              },
            ]}
          >
            <Icon
              name={item.icon}
              size={large ? 18 : 21}
              color={active ? c.green : c.muted}
            />
            <Text
              style={{
                fontSize: large ? 15 : 12,
                color: active ? c.green : c.muted,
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
  const { width } = useWindowDimensions();
  const { ready, storageError } = useWalk();
  // Use identical navigation markup on the server and the first client render.
  const large = ready && width >= 840;
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={{
            backgroundColor: c.paper,
            borderBottomWidth: 1,
            borderColor: c.border,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 1200,
              alignSelf: 'center',
              paddingHorizontal: large ? 40 : 18,
              paddingVertical: large ? 14 : 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mura, план прогулки"
              onPress={() => router.navigate('/')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
            >
              <Image
                source={require('../../assets/brand/mura-icon.png')}
                style={{
                  width: large ? 47 : 36,
                  height: large ? 47 : 36,
                  borderRadius: large ? 13 : 10,
                }}
              />
              <View>
                <Text
                  style={{
                    fontFamily: serif,
                    color: c.green,
                    fontSize: large ? 31 : 24,
                    lineHeight: large ? 33 : 26,
                  }}
                >
                  {brand.name}
                </Text>
                <Text
                  style={{
                    fontSize: large ? 12 : 10,
                    color: c.muted,
                    letterSpacing: 0.2,
                  }}
                >
                  {brand.subtitle}
                </Text>
              </View>
            </Pressable>
            {large ? (
              <Nav large />
            ) : (
              <Text style={{ color: c.muted, fontSize: 12 }}>
                {ru.nav.city}
              </Text>
            )}
          </View>
        </View>
        {ready ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={{
              alignItems: 'center',
              paddingBottom: large ? 36 : 16,
            }}
          >
            <View
              style={{
                width: '100%',
                maxWidth: 1200,
                paddingHorizontal: large ? 40 : 16,
                paddingTop: large ? 30 : 16,
                gap: large ? 24 : 16,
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
              backgroundColor: c.paper,
              borderTopColor: c.border,
              borderTopWidth: 1,
            }}
          >
            {action && ready && (
              <View
                style={{
                  paddingTop: 7,
                  paddingHorizontal: 16,
                  paddingBottom: 2,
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
export const useWide = () => useWindowDimensions().width >= 840;
export function Columns({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  const wide = useWide();
  return (
    <View
      style={{
        flexDirection: wide ? 'row' : 'column',
        gap: wide ? 26 : 16,
        alignItems: 'stretch',
      }}
    >
      <View style={{ flex: wide ? 1.13 : undefined, minWidth: 0, gap: 16 }}>
        {left}
      </View>
      <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: 16 }}>
        {right}
      </View>
    </View>
  );
}
