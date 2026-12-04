import React, {useEffect} from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from '../src/state/context';
import { LocaleProvider, useLocale } from '../src/i18n';
import { GuideProvider } from '../src/guide/provider';
import { colors } from '../src/ui/tokens';
function DocumentLanguage(){
  const {language}=useLocale();
  useEffect(()=>{
    if(Platform.OS!=='web')return;
    document.documentElement.lang=language;
    document.title='SAPAR — '+({ru:'Культурный путеводитель',kk:'Мәдени жолсілтеме',en:'Astana cultural guide'}[language]);
  },[language]);
  return null;
}
export default function Layout() {
  return (
    <SafeAreaProvider>
      <LocaleProvider><Provider><GuideProvider><DocumentLanguage/>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none',
            contentStyle: { backgroundColor: colors.paper },
          }}
        />
      </GuideProvider></Provider></LocaleProvider>
    </SafeAreaProvider>
  );
}
