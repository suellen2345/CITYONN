import { Tabs } from 'expo-router/js-tabs';

import { BottomBar, bottomBarItem, bottomBarOptions } from '@/components/bottom-bar';

export default function TabLayout() {
  return (
    <Tabs
      backBehavior="none"
      screenOptions={{ ...bottomBarOptions, headerShown: false, lazy: false }}
      tabBar={(props) => <BottomBar {...props} />}
    >
      <Tabs.Screen name="(inicio)" options={bottomBarItem('Início', 'home')} />
      <Tabs.Screen name="comparacao-de-preco" options={bottomBarItem('Pesquisar', 'search')} />
      <Tabs.Screen name="ofertas-e-cupons" options={bottomBarItem('Ofertas', 'ticket')} />
      <Tabs.Screen name="minha-localizacao" options={bottomBarItem('Localização', 'map-pin')} />
      <Tabs.Screen name="mais" options={bottomBarItem('Mais', 'menu')} />
    </Tabs>
  );
}
