import { ActivityIndicator } from 'react-native';
import { CatalogAction } from './catalog-action';
import { CatalogEmpty } from './catalog-screen';

export function CatalogQueryState({
  query,
}: {
  query: { isError: boolean; isPending: boolean; refetch: () => Promise<unknown> };
}) {
  if (query.isError) {
    return (
      <>
        <CatalogEmpty message="Não foi possível carregar os dados." />
        <CatalogAction label="Tentar novamente" onPress={() => void query.refetch()} />
      </>
    );
  }
  if (query.isPending) return <ActivityIndicator accessibilityLabel="Carregando dados" />;
  return null;
}
