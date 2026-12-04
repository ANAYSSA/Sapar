import { LocalizedText as Text, useLocale } from '../i18n';
import React, { PropsWithChildren } from 'react';
import {
  Pressable,
  TextInput,
  View,
  StyleSheet,
  useWindowDimensions,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { colors as c, serif } from './tokens';
import { Icon, type IconName } from './icons';

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  panel: {
    borderRadius: 18,
    backgroundColor: c.panel,
    borderWidth: 1,
    borderColor: c.border,
    padding: 22,
    gap: 18,
  },
  heading: { fontFamily: serif, fontSize: 31, lineHeight: 38, color: c.ink },
  label: { fontWeight: '700', fontSize: 16, color: c.ink },
  body: { fontSize: 16, lineHeight: 24, color: c.ink },
  small: { fontSize: 14, lineHeight: 20, color: c.muted },
  num: { fontVariant: ['tabular-nums'] },
});
export function T({
  children,
  kind = 'body',
  style,
}: {
  children: React.ReactNode;
  kind?: 'body' | 'small' | 'heading' | 'label';
  style?: TextStyle;
}) {
  const big = useWindowDimensions().width >= 1440;
  const size = big
    ? {
        heading: { fontSize: 35, lineHeight: 42 },
        label: { fontSize: 17, lineHeight: 22 },
        body: { fontSize: 18, lineHeight: 26 },
        small: { fontSize: 16, lineHeight: 23 },
      }[kind]
    : undefined;
  return <Text style={[styles[kind], size, style]}>{children}</Text>;
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const wide = useWindowDimensions().width >= 1140;
  return (
    <View style={[styles.panel, { padding: wide ? 26 : 18 }, style]}>
      {children}
    </View>
  );
}
export function Btn({
  children,
  onPress,
  kind = 'primary',
  icon,
  disabled = false,
  label,
  style,
}: {
  children: React.ReactNode;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'quiet';
  icon?: IconName;
  disabled?: boolean;
  label?: string;
  style?: ViewStyle;
}) {
  const { t } = useLocale();
  const primary = kind === 'primary';
  const fg = primary ? c.panel : c.green;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        label ? t(label) : typeof children === 'string' ? t(children) : undefined
      }
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        {
          minHeight: 50,
          paddingVertical: 10,
          paddingHorizontal: 16,
          borderRadius: 11,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 9,
          backgroundColor: primary
            ? c.green
            : kind === 'secondary'
              ? c.mint
              : 'transparent',
          opacity: disabled ? 0.42 : pressed ? 0.76 : 1,
        },
        style,
      ]}
    >
      {icon && <Icon name={icon} color={fg} />}
      <Text
        style={{ fontSize: 16, fontWeight: '700', color: fg, flexShrink: 1 }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
export function Chip({
  text,
  selected,
  onPress,
  icon,
  label,
}: {
  text: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  label?: string;
}) {
  const { t } = useLocale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t(label ?? text)}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        {
          minHeight: 44,
          paddingHorizontal: 10,
          paddingVertical: 8,
          borderRadius: 9,
          borderWidth: 1,
          borderColor: selected ? c.green : c.border,
          backgroundColor: selected ? c.green : c.panel,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          opacity: pressed ? 0.76 : 1,
        },
      ]}
    >
      {icon && (
        <Icon name={icon} size={16} color={selected ? c.panel : c.muted} />
      )}
      <Text
        style={{
          fontSize: 14,
          fontWeight: selected ? '700' : '500',
          color: selected ? c.panel : c.ink,
        }}
      >
        {text}
      </Text>
    </Pressable>
  );
}
export function Field({
  title,
  style,
  ...props
}: TextInputProps & { title: string }) {
  const { t } = useLocale();
  const [focused, setFocus] = React.useState(false);
  return (
    <View style={{ gap: 7, flexGrow: 1, flexBasis: 110, minWidth: 90 }}>
      <T kind="label">{title}</T>
      <TextInput
        {...props}
        placeholder={props.placeholder ? t(props.placeholder) : undefined}
        accessibilityLabel={t(props.accessibilityLabel ?? title)}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={c.muted}
        onFocus={(e) => {
          setFocus(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          props.onBlur?.(e);
        }}
        style={[
          {
            backgroundColor: props.editable === false ? c.soft : c.panel,
            borderColor: focused ? c.green : c.border,
            borderWidth: 1.4,
            borderRadius: 9,
            color: c.ink,
            minHeight: 50,
            paddingHorizontal: 13,
            paddingVertical: 10,
            fontSize: 21,
            fontVariant: ['tabular-nums'],
          },
          style,
        ]}
      />
    </View>
  );
}
export function Notice({
  children,
  error = false,
}: PropsWithChildren<{ error?: boolean }>) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        padding: 13,
        borderRadius: 12,
        backgroundColor: error ? c.errorBg : c.mint,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 9,
      }}
    >
      <Icon
        name={error ? 'warn' : 'book'}
        size={18}
        color={error ? c.error : c.green}
      />
      <Text
        style={{
          flex: 1,
          color: error ? c.error : c.green,
          fontSize: 14,
          lineHeight: 20,
        }}
      >
        {children}
      </Text>
    </View>
  );
}
export function PageTitle({
  title,
  sub,
  compact: requestedCompact,
  action,
}: {
  title: string;
  sub?: string;
  compact?: boolean;
  action?: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const compact = requestedCompact ?? width < 840;
  const big = width >= 1450;
  return (
    <View
      style={{
        flexDirection: compact ? 'column' : 'row',
        alignItems: compact ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: compact ? 10 : 20,
      }}
    >
      <View style={{ gap: 5, flexShrink: 1 }}>
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: serif,
            fontWeight: '400',
            fontSize: compact ? 37 : big ? 62 : 54,
            lineHeight: compact ? 43 : big ? 70 : 62,
            color: c.ink,
            letterSpacing: compact ? -1.2 : -2.4,
          }}
        >
          {title}
        </Text>
        {sub && <T style={{ color: c.muted }}>{sub}</T>}
      </View>
      {action}
    </View>
  );
}
export function Rule() {
  return <View style={{ height: 1, backgroundColor: c.border }} />;
}
