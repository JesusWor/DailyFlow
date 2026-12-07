import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Appearance, AppState } from 'react-native';
import { Button, EmptyState, Screen } from '@/components/ui';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

// La lectura es síncrona: la primera pantalla ya se dibuja con los datos.
useStore.getState().refresh();

export default function RootLayout() {
  const theme = useTheme();
  const t = useT();
  const { ready, error, refresh, setToday } = useStore();
  const preference = useStore((s) => s.settings.theme);
  const hasProfile = useStore((s) => s.profile !== null);

  useEffect(() => {
    Appearance.setColorScheme?.(preference === 'system' ? 'auto' : preference);
  }, [preference]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(setToday, 30_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, [refresh, setToday]);

  if (error && !ready) {
    return (
      <Screen kind="stack">
        <EmptyState icon="alert-circle" title={t.common.error}>
          <Button label={t.common.retry} onPress={refresh} />
        </EmptyState>
      </Screen>
    );
  }

  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background[0] },
        }}
      >
        <Stack.Protected guard={hasProfile}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="activity/[id]" />
          <Stack.Screen name="activity/form" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={!hasProfile}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
