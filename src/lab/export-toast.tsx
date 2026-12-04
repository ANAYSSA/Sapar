import React, { useEffect } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import type { Language } from '../i18n';
import type { Format } from './export';
const text = {
  ru: {
    download: 'Начато скачивание',
    share: 'Отправлено через меню «Поделиться»',
  },
  kk: {
    download: 'Жүктеп алу басталды',
    share: 'Бөлісу мәзірі арқылы жіберілді',
  },
  en: { download: 'Download started', share: 'Shared using the share menu' },
};
export function ExportToast({
  notice,
  language,
  onClear,
}: {
  notice: { format: Format } | null;
  language: Language;
  onClear: (v: null) => void;
}) {
  const message = notice
    ? text[language][Platform.OS === 'web' ? 'download' : 'share'] +
      ' · ' +
      notice.format.toUpperCase()
    : '';
  useEffect(() => {
    if (!notice) return;
    if (Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(message);
    const timer = setTimeout(() => onClear(null), 4200);
    return () => clearTimeout(timer);
  }, [notice, message, onClear]);
  if (!notice) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      testID="lab-export-toast"
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        backgroundColor: '#164D44',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 10,
      }}
    >
      <Text style={{ color: '#FFF7E9', fontSize: 14, fontWeight: '600' }}>
        {message}
      </Text>
    </View>
  );
}
