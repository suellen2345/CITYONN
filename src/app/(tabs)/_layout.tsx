import { Tabs } from 'expo-router/js-tabs';

import { BottomBar, bottomBarItem, bottomBarOptions } from '@/components/bottom-bar';
import { PUBLIC_TABS } from '@/features/navigation/public-tabs';
import { useCatalogCity } from '@/features/location/catalog-city';

export default function TabLayout() {
  const { city } = useCatalogCity();
  return (
    <Tabs
      key={city.id}
      backBehavior="history"
      screenOptions={{ ...bottomBarOptions, headerShown: false, tabBarHideOnKeyboard: true }}
      tabBar={(props) => <BottomBar {...props} />}
    >
      {PUBLIC_TABS.map(({ name, label, icon }) => (
        <Tabs.Screen key={name} name={name} options={bottomBarItem(label, icon)} />
      ))}
    </Tabs>
  );
}
