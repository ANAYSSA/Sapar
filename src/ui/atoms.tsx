import React, { PropsWithChildren } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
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
    borderRadius: 22,
    backgroundColor: c.panel,
    borderWidth: 1,
    borderColor: c.border,
    padding: 22,
    gap: 18,
  },
  heading: { fontFamily: serif, fontSize: 30, lineHeight: 36, color: c.ink },
  label: { fontWeight: '700', fontSize: 14, color: c.ink },
  body: { fontSize: 15, lineHeight: 22, color: c.ink },
  small: { fontSize: 13, lineHeight: 19, color: c.muted },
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
  return <Text style={[styles[kind], style]}>{children}</Text>;
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.panel, style]}>{children}</View>;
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
  const primary = kind === 'primary';
  const fg = primary ? c.panel : c.green;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        label ?? (typeof children === 'string' ? children : undefined)
      }
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        {
          minHeight: 48,
          paddingVertical: 10,
          paddingHorizontal: 16,
          borderRadius: 13,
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
        style={{ fontSize: 15, fontWeight: '700', color: fg, flexShrink: 1 }}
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
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? text}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        {
          minHeight: 44,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: selected ? c.green : c.border,
          backgroundColor: selected ? c.mint : c.panel,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          opacity: pressed ? 0.76 : 1,
        },
      ]}
    >
      {icon && (
        <Icon name={icon} size={16} color={selected ? c.green : c.muted} />
      )}
      <Text
        style={{
          fontSize: 14,
          fontWeight: selected ? '700' : '500',
          color: selected ? c.green : c.ink,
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
  const [focused, setFocus] = React.useState(false);
  return (
    <View style={{ gap: 7, flexGrow: 1, flexBasis: 110, minWidth: 90 }}>
      <T kind="label">{title}</T>
      <TextInput
        {...props}
        accessibilityLabel={props.accessibilityLabel ?? title}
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
            borderRadius: 12,
            color: c.ink,
            minHeight: 48,
            paddingHorizontal: 13,
            paddingVertical: 10,
            fontSize: 17,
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
  compact = false,
}: {
  title: string;
  sub?: string;
  compact?: boolean;
}) {
  return (
    <View style={{ gap: 5 }}>
      <Text
        accessibilityRole="header"
        style={{
          fontFamily: serif,
          fontSize: compact ? 35 : 47,
          lineHeight: compact ? 42 : 57,
          color: c.ink,
          letterSpacing: -1,
        }}
      >
        {title}
      </Text>
      {sub && <T style={{ color: c.muted }}>{sub}</T>}
    </View>
  );
}
export function Rule() {
  return <View style={{ height: 1, backgroundColor: c.border }} />;
}
