import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Platform, Pressable, Text, View, type TextProps } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  isLanguage,
  languages,
  languageNames,
  translate,
  type Language,
} from './translate';

export {
  translate,
  languageNames,
  languages,
  type Language,
} from './translate';
import brand from '../brand/config.json';
const storageKey = 'mura.language.v1';
interface Locale {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (copy: string) => string;
}
const Context = createContext<Locale>({
  language: 'ru',
  setLanguage: () => {},
  t: (copy) => copy,
});
export function LocaleProvider({ children }: PropsWithChildren) {
  const [language, setCurrent] = useState<Language>('ru');
  const chosen = useRef(false);
  const pendingWrite = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(storageKey)
      .then((value) => {
        if (mounted && !chosen.current && isLanguage(value)) setCurrent(value);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);
  const setLanguage = useCallback((next: Language) => {
    chosen.current = true;
    setCurrent(next);
    pendingWrite.current = pendingWrite.current
      .then(() => AsyncStorage.setItem(storageKey, next))
      .catch(() => {});
  }, []);
  const locale = useMemo<Locale>(
    () => ({
      language,
      setLanguage,
      t: (copy) => translate(language, copy),
    }),
    [language, setLanguage],
  );
  return <Context.Provider value={locale}>{children}</Context.Provider>;
}
export const useLocale = () => useContext(Context);

// RN receives separate children for literal JSX text, times and numbers.
// Join the textual runs into a complete translatable sentence before rendering.
export function LocalizedText({
  children,
  accessibilityLabel,
  ...props
}: TextProps) {
  const { language, t } = useLocale();
  const parts = React.Children.toArray(children);
  const content = parts.every(
    (p) => typeof p === 'string' || typeof p === 'number',
  )
    ? t(parts.join(''))
    : parts.map((p) => (typeof p === 'string' ? t(p) : p));
  const languageProps =
    Platform.OS === 'web'
      ? { lang: language }
      : { accessibilityLanguage: language };
  return (
    <Text
      {...languageProps}
      {...props}
      accessibilityLabel={
        accessibilityLabel ? t(accessibilityLabel) : undefined
      }
    >
      {content}
    </Text>
  );
}

export function LanguageSelector({
  compact = false,
  dark = false,
}: {
  compact?: boolean;
  dark?: boolean;
}) {
  const { language, setLanguage, t } = useLocale();
  return (
    <View
      accessibilityLabel={t('Язык')}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: dark ? '#799D88' : '#C0CCBF',
        borderRadius: 12,
        padding: 2,
      }}
    >
      {languages.map((code) => {
        const selected = language === code;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityLabel={languageNames[code]}
            accessibilityState={{ selected }}
            onPress={() => setLanguage(code)}
            style={({ pressed }) => ({
              minHeight: 44,
              minWidth: 44,
              paddingHorizontal: 6,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 9,
              backgroundColor: selected
                ? dark
                  ? brand.background
                  : brand.accent
                : 'transparent',
              opacity: pressed ? 0.72 : 1,
            })}
          >
            <Text
              style={{
                fontSize: compact ? 12 : 14,
                fontWeight: selected ? '800' : '600',
                color: selected
                  ? dark
                    ? brand.accent
                    : brand.background
                  : dark
                    ? brand.background
                    : '#164A3D',
              }}
            >
              {code.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
