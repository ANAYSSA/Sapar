import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors as c, frame, serif } from '../ui/tokens';
import { Icon } from '../ui/icons';
import { useGuide } from './context';

const styles = StyleSheet.create({
  text: { fontSize: 15, lineHeight: 21, color: c.ink },
  small: { fontSize: 12, lineHeight: 17, color: c.muted },
  content: { padding: 17, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  caption: { fontSize: 12, fontWeight: '700', lineHeight: 17, color: c.green },
  card: { borderRadius: 15, padding: 13, gap: 5 },
  close: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  field: {
    flex: 1,
    fontSize: 16,
    color: c.ink,
    minHeight: 44,
    maxHeight: 95,
    padding: 10,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    backgroundColor: c.panel,
  },
  send: {
    minWidth: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: c.green,
  },
});

export function Conversation({ onClose }: { onClose?: () => void }) {
  const g = useGuide(),
    w = g.words;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const close = useRef<React.ComponentRef<typeof Pressable>>(null);
  const { height } = useWindowDimensions();
  useEffect(() => {
    if (!onClose) return;
    const id = setTimeout(() => {
      if (!close.current) return;
      if (Platform.OS === 'web') close.current.focus();
      else AccessibilityInfo.sendAccessibilityEvent(close.current, 'focus');
    }, 100);
    return () => clearTimeout(id);
  }, [onClose]);
  const disabled = g.busy || !g.input.trim() || !g.ready;
  return (
    <View style={{ flex: 1, minHeight: 0, backgroundColor: c.panel }}>
      <View
        style={[
          styles.row,
          {
            paddingHorizontal: 17,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: c.border,
          },
        ]}
      >
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 15,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.mint,
          }}
        >
          <Icon name="guide" color={c.green} size={22} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: serif,
              fontSize: 23,
              lineHeight: 29,
              color: c.ink,
            }}
          >
            {w.title}
          </Text>
          <Text numberOfLines={2} style={styles.small}>
            {g.caption}
          </Text>
        </View>
        {onClose && (
          <Pressable
            ref={close}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={w.close}
            testID="guide-close"
            style={({ pressed }) => [
              styles.close,
              { backgroundColor: pressed ? c.mint : c.soft },
            ]}
          >
            <Text
              accessible={false}
              style={{ fontSize: 25, color: c.green, lineHeight: 29 }}
            >
              ×
            </Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        ref={scroll}
        style={{ flex: 1, minHeight: 0 }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => {
          if (g.messages.length || g.busy || g.status)
            scroll.current?.scrollToEnd({ animated: false });
        }}
      >
        <View style={[styles.card, { backgroundColor: c.mint }]}>
          <Text style={styles.caption}>
            {w.local} · {g.caption}
          </Text>
          <Text
            testID="guide-context"
            style={[styles.text, { fontWeight: '600' }]}
          >
            {g.ready ? g.summary : w.loading}
          </Text>
          {!!g.detail && (
            <Text testID="guide-context-detail" style={styles.text}>
              {g.detail}
            </Text>
          )}
        </View>
        {!g.messages.length &&
          g.prompts.map((q) => (
            <Pressable
              key={q}
              disabled={g.busy || !g.ready}
              accessibilityRole="button"
              accessibilityLabel={q}
              onPress={() => g.send(q)}
              style={({ pressed }) => [
                styles.row,
                {
                  paddingHorizontal: 13,
                  paddingVertical: 10,
                  minHeight: 44,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: c.border,
                  backgroundColor: pressed ? c.mint : c.panel,
                },
              ]}
            >
              <Text style={[styles.text, { flex: 1, color: c.green }]}>
                {q}
              </Text>
              <Icon name="arrow" color={c.green} size={16} />
            </Pressable>
          ))}
        <View accessibilityLiveRegion="polite" style={{ gap: 10 }}>
          {g.messages.map((m, i) => (
            <View
              key={i}
              style={[
                styles.card,
                {
                  backgroundColor: m.role === 'user' ? c.soft : c.mint,
                  marginLeft: m.role === 'user' ? 24 : 0,
                  marginRight: m.role === 'assistant' ? 14 : 0,
                },
              ]}
            >
              <Text style={styles.caption}>
                {m.role === 'user' ? w.you : w.title} · {m.caption}
              </Text>
              <Text selectable style={styles.text}>
                {m.content}
              </Text>
            </View>
          ))}
          {g.busy && <Text style={styles.small}>{w.busy}</Text>}
          {!!g.status && (
            <Text
              accessibilityRole="alert"
              style={[styles.text, { color: c.error }]}
            >
              {w[g.status]}
            </Text>
          )}
        </View>
        {!!g.messages.length && (
          <Pressable
            accessibilityRole="button"
            onPress={g.clear}
            style={{
              minHeight: 44,
              justifyContent: 'center',
              alignSelf: 'flex-start',
            }}
          >
            <Text
              style={{
                color: c.green,
                fontSize: 14,
                textDecorationLine: 'underline',
              }}
            >
              {w.clear}
            </Text>
          </Pressable>
        )}
        <Text style={styles.small}>{w.privacy}</Text>
      </ScrollView>
      <View
        style={[
          styles.row,
          {
            borderTopWidth: 1,
            borderTopColor: c.border,
            paddingHorizontal: 13,
            paddingVertical: height < 520 ? 6 : 11,
          },
        ]}
      >
        <TextInput
          testID="guide-input"
          accessibilityLabel={w.what}
          placeholder={w.input}
          placeholderTextColor={c.muted}
          maxLength={650}
          value={g.input}
          onChangeText={g.setInput}
          editable={!g.busy}
          multiline
          style={styles.field}
        />
        <Pressable
          testID="guide-send"
          accessibilityRole="button"
          accessibilityLabel={w.send}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => g.send(g.input)}
          style={({ pressed }) => [
            styles.send,
            { opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
          ]}
        >
          <Icon name="arrow" color={c.panel} />
        </Pressable>
      </View>
    </View>
  );
}

type LayerProps = React.PropsWithChildren<{
  visible: boolean;
  reduced: boolean;
  close: () => void;
}>;
function AndroidLayer({ children, visible, reduced, close }: LayerProps) {
  // Use the Activity's own coordinates. A separate Android Dialog may pan its
  // window again when a multiline field opens the edge-to-edge keyboard.
  const opacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    if (visible) setMounted(true);
    const animation = Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: reduced ? 0 : 140,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, reduced, opacity]);
  useEffect(() => {
    if (!visible) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => back.remove();
  }, [visible, close]);
  return visible || mounted ? (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFill, { zIndex: 15, opacity }]}
    >
      {children}
    </Animated.View>
  ) : null;
}
function GuideLayer({ children, visible, reduced, close }: LayerProps) {
  if (Platform.OS === 'android')
    return (
      <AndroidLayer visible={visible} reduced={reduced} close={close}>
        {children}
      </AndroidLayer>
    );
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduced ? 'none' : 'fade'}
      onRequestClose={close}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {children}
    </Modal>
  );
}

export function GuideOverlay() {
  const g = useGuide(),
    w = g.words;
  const { width, height } = useWindowDimensions(),
    safe = useSafeAreaInsets();
  const large = g.ready && width >= frame.tablet;
  const [imeTop, setImeTop] = useState<number | null>(null);
  const keyboard = imeTop !== null;

  const [reduced, setReduced] = useState(true);
  const [webInset, setWebInset] = useState(0);
  const launcher = useRef<React.ComponentRef<typeof Pressable>>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (event) =>
      setImeTop(event.endCoordinates.screenY),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () => setImeTop(null));
    const reduce = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) setReduced(value);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      show.remove();
      hide.remove();
      reduce.remove();
    };
  }, []);
  useEffect(() => {
    if (Platform.OS !== 'web' || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const update = () =>
      setWebInset(
        Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop),
      );
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, []);
  useEffect(() => {
    if (!g.isOpen && wasOpen.current) {
      const id = setTimeout(() => {
        if (!launcher.current) return;
        if (Platform.OS === 'web') launcher.current.focus();
        else
          AccessibilityInfo.sendAccessibilityEvent(launcher.current, 'focus');
      }, 150);
      wasOpen.current = false;
      return () => clearTimeout(id);
    }
    wasOpen.current = g.isOpen;
  }, [g.isOpen]);
  if (g.path === '/guide') return null;
  const close = g.closeGuide;
  return (
    <>
      {((!keyboard && webInset < 120) || g.isOpen) && (
        <Pressable
          ref={launcher}
          testID="guide-launcher"
          accessibilityRole="button"
          accessibilityLabel={w.launch}
          accessibilityState={{ expanded: g.isOpen }}
          importantForAccessibility={g.isOpen ? 'no-hide-descendants' : 'auto'}
          onPress={() => g.openGuide()}
          style={({ pressed }) => ({
            position: 'absolute',
            bottom: safe.bottom + (large ? 22 : 5),
            right: safe.right + (large ? 22 : 9),
            zIndex: 9,
            minHeight: large ? 47 : 45,
            minWidth: 45,
            paddingHorizontal: large ? 16 : 0,
            borderRadius: 24,
            backgroundColor: c.green,
            opacity: pressed ? 0.85 : 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: '0px 3px 10px rgba(15,44,41,0.20)',
          })}
        >
          <Icon name="guide" color={c.panel} size={22} />
          {large && (
            <Text style={{ color: c.panel, fontWeight: '700', fontSize: 15 }}>
              {w.launch}
            </Text>
          )}
        </Pressable>
      )}
      <GuideLayer visible={g.isOpen} reduced={reduced} close={close}>
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-end',
          }}
        >
          <Pressable
            testID="guide-backdrop"
            accessible={false}
            importantForAccessibility="no"
            focusable={false}
            onPress={close}
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: large
                  ? 'rgba(15,38,38,0.12)'
                  : 'rgba(15,38,38,0.35)',
              },
            ]}
          />
          <KeyboardAvoidingView
            pointerEvents="box-none"
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{
              position: 'absolute',
              top: safe.top + (large ? 16 : 8),
              left: 0,
              right: 0,
              // The Android Activity reports the IME top in screen coordinates.
              ...(Platform.OS === 'android' && imeTop !== null
                ? { height: Math.max(1, imeTop - safe.top - (large ? 16 : 8)) }
                : { bottom: webInset }),
              justifyContent: 'flex-end',
              alignItems: large ? 'flex-end' : 'stretch',
              marginRight: large ? 22 : 0,
              marginBottom: large ? 18 : 0,
            }}
          >
            <View
              testID="guide-panel"
              accessibilityViewIsModal
              accessibilityLabel={w.title}
              style={{
                height: Math.min(
                  large ? 650 : 810,
                  Math.round(height * (large ? 0.84 : 0.91)),
                  Platform.OS === 'android' && imeTop !== null
                    ? Math.max(1,imeTop-safe.top-(large ? 16 : 8)-(large ? 18 : 0)) : Infinity,
                ),
                maxHeight: '100%',
                width: large ? 420 : '100%',
                paddingBottom: large || keyboard ? 0 : safe.bottom,
                backgroundColor: c.panel,
                overflow: 'hidden',
                borderRadius: large ? 20 : 0,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                borderWidth: 1,
                borderColor: c.border,
                boxShadow: '0px 8px 34px rgba(16,48,42,0.15)',
              }}
            >
              <Conversation onClose={close} />
            </View>
          </KeyboardAvoidingView>
        </View>
      </GuideLayer>
    </>
  );
}
