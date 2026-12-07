import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import type { IconName } from '@/components/ui';
import { useT } from '@/i18n';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const theme = useTheme();
  const t = useT().tabs;
  const tabs: { name: string; title: string; icon: IconName }[] = [
    { name: 'index', title: t.home, icon: 'home' },
    { name: 'activities', title: t.activities, icon: 'list' },
    { name: 'calendar', title: t.calendar, icon: 'calendar' },
    { name: 'statistics', title: t.stats, icon: 'stats-chart' },
    { name: 'profile', title: t.profile, icon: 'person' },
  ];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.background[0] },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopColor: theme.border,
          elevation: 0,
        },
        tabBarBackground: () => (
          <BlurView
            intensity={70}
            tint={theme.dark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ),
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={icon} color={color as string} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
