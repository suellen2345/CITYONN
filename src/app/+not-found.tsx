import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';

export default function NotFoundRoute() {
  return (
    <CatalogScreen title="Página indisponível" showBack editorial>
      <CatalogEmpty message="Este endereço não corresponde a uma página do CITYONN." />
    </CatalogScreen>
  );
}
