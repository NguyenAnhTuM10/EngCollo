import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Platform, type ColorValue } from 'react-native';

import type { IconName } from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayKey, isDue } from '@/lib/logic';
import { useStore } from '@/lib/store';

// Filled icon when the tab is active, outline otherwise: one icon family, one style per state.
const icon = (active: IconName, inactive: IconName) =>
  function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <MaterialCommunityIcons name={focused ? active : inactive} size={28} color={color as string} aria-hidden />;
  };

export default function TabsLayout() {
  const theme = useTheme();
  const onboarded = useStore((s) => s.onboarded);
  const consentAsked = useStore((s) => s.aiConsent !== null);
  const dueCount = useStore((s) => s.cards.filter((c) => isDue(c.due, dayKey())).length);

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!consentAsked) return <Redirect href="/consent" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        // Native sizes the bar itself (safe-area aware); the web default is too short for icon + label.
        tabBarStyle: [
          { backgroundColor: theme.card, borderTopColor: theme.border, borderTopWidth: 2 },
          Platform.OS === 'web' ? { height: 68, paddingTop: 6, paddingBottom: 8 } : null,
        ],
        tabBarLabelStyle: { fontSize: 12, fontFamily: Fonts.bodyBold },
        tabBarBadgeStyle: { backgroundColor: theme.aqua, color: '#FFFFFF', fontFamily: Fonts.bodyBold },
      }}>
      <Tabs.Screen name="index" options={{ title: 'IELTS', tabBarIcon: icon('image-filter-hdr', 'image-filter-hdr') }} />
      <Tabs.Screen name="talk" options={{ title: 'Giao tiếp', tabBarIcon: icon('forum', 'forum-outline') }} />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Ôn tập',
          tabBarIcon: icon('cards', 'cards-outline'),
          tabBarBadge: dueCount > 0 ? dueCount : undefined,
        }}
      />
      <Tabs.Screen name="notes" options={{ title: 'Sổ tay', tabBarIcon: icon('notebook', 'notebook-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Hồ sơ', tabBarIcon: icon('account-circle', 'account-circle-outline') }} />
    </Tabs>
  );
}
