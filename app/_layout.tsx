import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from '../src/state/context';
import { colors } from '../src/ui/tokens';
export default function Layout() {
  return (
    <SafeAreaProvider>
      <Provider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none',
            contentStyle: { backgroundColor: colors.paper },
          }}
        />
      </Provider>
    </SafeAreaProvider>
  );
}
