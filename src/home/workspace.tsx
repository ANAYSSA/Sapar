import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useLocale } from '../i18n';
import { RealWorkspace } from '../city/real-workspace';
import { CaseWorkspace } from '../ui/plan';
import { Shell, useWide } from '../ui/shell';
import { Icon } from '../ui/icons';
import { Btn } from '../ui/atoms';
import { colors as c } from '../ui/tokens';
import { workspaceCopy } from './workspace-copy';

export function Workspace() {
  const { mode } = useLocalSearchParams<{ mode?: string }>(),
    router = useRouter();
  const { language } = useLocale(),
    l = workspaceCopy[language],
    wide = useWide();
  const active = mode === 'case' ? 'case' : 'real';
  const tabs = (
    <View
      style={{
        paddingHorizontal: wide ? 0 : 12,
        paddingVertical: wide ? 0 : 7,
        flexDirection: wide ? 'row' : 'column',
        alignItems: wide ? 'center' : 'stretch',
        justifyContent: 'space-between',
        gap: 5,
      }}
    >
      <View
        accessibilityRole="tablist"
        accessibilityLabel={l.selectMode}
        style={{
          alignSelf: wide ? 'flex-start' : 'stretch',
          flexDirection: 'row',
          padding: 3,
          gap: 2,
          borderRadius: 13,
          borderColor: c.border,
          borderWidth: 1,
          backgroundColor: c.panel,
        }}
      >
        {(['case', 'real'] as const).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityLabel={key === 'case' ? l.model : l.real}
            accessibilityState={{ selected: active === key }}
            onPress={() => {
              if (active !== key) router.setParams({ mode: key, view: 'plan' });
            }}
            style={({ pressed }) => ({
              flex: wide ? undefined : 1,
              minHeight: 43,
              paddingHorizontal: wide ? 20 : 8,
              borderRadius: 10,
              backgroundColor: key === active ? c.canopy : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              flexDirection: 'row',
              opacity: pressed ? 0.76 : 1,
            })}
          >
            <Icon
              name={key === 'case' ? 'venues' : 'pin'}
              size={16}
              color={key === active ? c.panel : c.green}
            />
            <Text
              style={{
                color: key === active ? c.panel : c.ink,
                fontSize: wide ? 16 : 14,
                fontWeight: '700',
                flexShrink: 1,
              }}
            >
              {key === 'case' ? l.model : l.real}
            </Text>
          </Pressable>
        ))}
      </View>
      {wide && (
        <Btn kind="quiet" icon="data" onPress={() => router.push('/demo')}>
          {l.lab}
        </Btn>
      )}
    </View>
  );
  return active === 'case' ? (
    <CaseWorkspace tabs={tabs} />
  ) : (
    <Shell>
      {tabs}
      <RealWorkspace />
    </Shell>
  );
}
