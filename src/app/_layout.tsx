import { Baloo2_700Bold, Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2';
import { Nunito_500Medium, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';

import { useTheme } from '@/hooks/use-theme';
import { initMonitoring, withMonitoring } from '@/lib/monitoring';
import { useStore } from '@/lib/store';

initMonitoring();
SplashScreen.preventAutoHideAsync();

function RootLayout() {
  const hydrated = useStore((s) => s.hydrated);
  const c = useTheme();
  // Light only: the navigator background matches the app's misty-white page; accent follows the picked theme.
  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: { ...DefaultTheme.colors, primary: c.primary, background: c.background, card: c.card, text: c.text, border: c.border },
    }),
    [c],
  );
  // Only the weights the app uses, plus the icon font, so text and icons never flash in a fallback.
  const [fontsLoaded, fontError] = useFonts({
    Baloo2_700Bold,
    Baloo2_800ExtraBold,
    Nunito_500Medium,
    Nunito_800ExtraBold,
    Nunito_900Black,
    ...MaterialCommunityIcons.font,
  });
  const ready = hydrated && (fontsLoaded || Boolean(fontError));

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="lesson/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="talk/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="consent" options={{ gestureEnabled: false }} />
        <Stack.Screen name="privacy" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default withMonitoring(RootLayout);
