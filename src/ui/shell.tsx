import { LanguageSelector, useLocale } from '../i18n';
import { workspaceCopy } from '../home/workspace-copy';
import { homeCopy } from '../home/copy';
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
import { brand, colors as c, frame } from './tokens';
import { Icon, type IconName } from './icons';
import { Notice } from './atoms';

function Nav({ large }: { large: boolean }) {
  const { language } = useLocale(),
    copy = homeCopy[language];
  const l = workspaceCopy[language];
  const wideBar = useWindowDimensions().width >= 1280;
  const nav: { name: string; path: string; icon: IconName }[] = [
    { name: l.discover, path: '/', icon: 'plan' },
    { name: l.atlas, path: '/city', icon: 'pin' },
    { name: copy.route, path: '/route', icon: 'route' },
    { name: copy.venues, path: '/venues', icon: 'venues' },
    // The miniature fits only the widest bar; elsewhere it is reached from the homepage.
    ...(large && wideBar ? [{ name: ({ ru: '3D-город', kk: '3D қала', en: '3D city' } as const)[language], path: '/quarter', icon: 'venues' as const }] : []),
    { name: l.lab, path: '/demo', icon: 'data' },
  ];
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
        const fg = active ? c.green : c.muted;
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
              backgroundColor: large && active ? c.mint : 'transparent',
              opacity: pressed ? 0.72 : 1,
            })}
          >
            <Icon name={item.icon} size={large ? 18 : 20} color={fg} />
            <Text
              style={{
                fontSize: large ? 16 : 10,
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
  workspace = false,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  workspace?: boolean;
}) {
  const { language } = useLocale(),
    copy = homeCopy[language];
  const { width } = useWindowDimensions(),
    { ready, storageError } = useWalk(),
    router = useRouter();
  // Export and hydration share the compact header until local state is ready.
  const large = ready && width >= frame.tablet;
  const fullNav = ready && width >= 1120;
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
            backgroundColor: c.panel,
            borderBottomWidth: 1,
            borderBottomColor: c.border,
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
              accessibilityLabel={copy.home}
              onPress={() => router.navigate('/')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: large ? 12 : 8,
              }}
            >
              <Image
                source={require('../../assets/sapar/icon.png')}
                style={{
                  width: large ? 48 : 36,
                  height: large ? 48 : 36,
                  borderRadius: large ? 12 : 9,
                }}
              />
              <View>
                <Text
                  style={{
                    fontWeight: '800',
                    color: c.canopy,
                    fontSize: large ? 32 : 23,
                    letterSpacing: 1.2,
                    lineHeight: large ? 39 : 27,
                  }}
                >
                  {brand.name}
                </Text>
              </View>
            </Pressable>
            {fullNav && <Nav large />}
            <LanguageSelector compact={!fullNav} />
          </View>
        </View>
        {ready && workspace && !large ? (
          <View style={{ flex: 1, minHeight: 0 }}>
            {!!storageError && <Notice error>{storageError}</Notice>}
            {children}
          </View>
        ) : ready ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={{
              alignItems: 'center',
              paddingBottom: large ? 95 : 24,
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
          <View
            style={{
              padding: inset,
              gap: 14,
              width: '100%',
              maxWidth: frame.maximum,
              alignSelf: 'center',
            }}
          >
            <View
              style={{
                width: '42%',
                height: 28,
                borderRadius: 6,
                backgroundColor: c.mint,
              }}
            />
            <View
              style={{
                height: 145,
                borderRadius: 16,
                backgroundColor: c.soft,
                justifyContent: 'center',
              }}
            >
              <ActivityIndicator color={c.green} />
            </View>
          </View>
        )}
        {!fullNav && (
          <View
            style={{
              backgroundColor: c.panel,
              borderTopColor: c.border,
              borderTopWidth: 1,
            }}
          >
            {action && ready && !large && (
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
            <View style={{ paddingRight: large ? 200 : 62 }}>
              <Nav large={false} />
            </View>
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
