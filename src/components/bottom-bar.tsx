import { BottomTabBar, type BottomTabBarProps, type TabsScreenOptions } from 'expo-router/js-tabs';
import { StyleSheet } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/app-icon';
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

export function bottomBarItem(title: string, iconName: AppIconName): TabsScreenOptions {
  return {
    title,
    tabBarAccessibilityLabel: title,
    tabBarIcon: ({ color }) => <AppIcon name={iconName} size={20} color={color} />,
  };
}

const styles = StyleSheet.create({
  bar: { backgroundColor: tokens.colors.surface, borderTopColor: tokens.colors.surface },
});
