import { BottomTabBar, type BottomTabBarProps, type TabsScreenOptions } from 'expo-router/js-tabs';
import { StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

export const bottomBarOptions: TabsScreenOptions = {
  tabBarActiveTintColor: tokens.colors.text,
  tabBarInactiveTintColor: tokens.colors.textMuted,
  tabBarActiveBackgroundColor: tokens.colors.brand,
  tabBarLabelPosition: 'below-icon',
  tabBarLabelStyle: tokens.typography.caption,
  tabBarItemStyle: { minHeight: tokens.sizes.touchTarget },
};

export function BottomBar(props: BottomTabBarProps) {
  return (
    <BottomTabBar
      {...props}
      style={[styles.bar, { height: tokens.sizes.bottomBar + props.insets.bottom }]}
    />
  );
}

export function bottomBarItem(title: string, symbol: string): TabsScreenOptions {
  return {
    title,
    tabBarAccessibilityLabel: title,
    tabBarIcon: ({ color }) => (
      <Text aria-hidden style={[styles.icon, { color }]}>
        {symbol}
      </Text>
    ),
  };
}

const styles = StyleSheet.create({
  bar: { backgroundColor: tokens.colors.surface, borderTopColor: tokens.colors.surface },
  icon: tokens.typography.heading,
});
