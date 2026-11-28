import { Baloo2_700Bold, Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2';
import { Nunito_500Medium, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Colors } from '@/constants/theme';
import { initMonitoring, withMonitoring } from '@/lib/monitoring';
import { useStore } from '@/lib/store';

initMonitoring();
SplashScreen.preventAutoHideAsync();

// Light only: the navigator background matches the app's misty-white page.
const c = Colors.light;
const NAV_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: c.primary, background: c.background, card: c.card, text: c.text, border: c.border },
};

function RootLayout() {
  const hydrated = useStore((s) => s.hydrated);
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
    <ThemeProvider value={NAV_THEME}>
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
