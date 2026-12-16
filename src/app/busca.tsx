import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';

export default function SearchRoute() {
  return (
    <CatalogScreen title="Busca global" showBack editorial>
      <CatalogEmpty message="A busca global estará disponível em uma próxima etapa." />
    </CatalogScreen>
  );
}
