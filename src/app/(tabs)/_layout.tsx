import { Tabs } from 'expo-router/js-tabs';

import { BottomBar, bottomBarItem, bottomBarOptions } from '@/components/bottom-bar';

export default function TabLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{ ...bottomBarOptions, headerShown: false }}
      tabBar={(props) => <BottomBar {...props} />}
    >
      <Tabs.Screen name="(inicio)" options={bottomBarItem('Início', '⌂')} />
      <Tabs.Screen name="comparacao-de-preco" options={bottomBarItem('Pesquisar', '⌕')} />
      <Tabs.Screen name="ofertas-e-cupons" options={bottomBarItem('Ofertas', '%')} />
      <Tabs.Screen name="minha-localizacao" options={bottomBarItem('Localização', '⊙')} />
      <Tabs.Screen name="mais" options={bottomBarItem('Mais', '≡')} />
    </Tabs>
  );
}
