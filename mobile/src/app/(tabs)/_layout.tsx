import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { colors, fonts } from '../../theme';

type IconProps = ComponentProps<typeof Ionicons>;

function tabIcon(name: IconProps['name']) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color as IconProps['color']} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryStrong,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Bugün', tabBarIcon: tabIcon('sunny-outline') }}
      />
      <Tabs.Screen
        name="dolabim"
        options={{ title: 'Dolabım', tabBarIcon: tabIcon('shirt-outline') }}
      />
      <Tabs.Screen
        name="stilist"
        options={{ title: 'Stilist', tabBarIcon: tabIcon('sparkles-outline') }}
      />
      <Tabs.Screen
        name="ekle"
        options={{ title: 'Ekle', tabBarIcon: tabIcon('add-circle-outline') }}
      />
    </Tabs>
  );
}
