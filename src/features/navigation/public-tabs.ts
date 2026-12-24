import type { AppIconName } from '@/components/app-icon';

export const PUBLIC_TABS = [
  { name: '(inicio)', label: 'Início', icon: 'home' },
  { name: '(explorar)', label: 'Explorar', icon: 'search' },
  { name: '(ofertas)', label: 'Ofertas', icon: 'ticket' },
  { name: '(mapa)', label: 'Mapa', icon: 'map-pin' },
  { name: '(mais)', label: 'Mais', icon: 'menu' },
] as const satisfies readonly { name: string; label: string; icon: AppIconName }[];

type PublicGroup = (typeof PUBLIC_TABS)[number]['name'];
type DetailPath =
  | 'categorias/[slug]'
  | 'estabelecimentos/[id]'
  | 'eventos/[id]'
  | 'ofertas-da-categoria/[slug]'
  | 'produtos/[kind]/[id]'
  | 'servicos/[id]'
  | 'promocoes/[id]'
  | 'cupons/[id]';

export function publicDetailPath<Path extends DetailPath>(
  segments: readonly string[],
  path: Path,
): `/(publico)/(tabs)/${PublicGroup}/${Path}` {
  const group = PUBLIC_TABS.find((tab) => segments.includes(tab.name))?.name ?? '(explorar)';
  return `/(publico)/(tabs)/${group}/${path}`;
}
