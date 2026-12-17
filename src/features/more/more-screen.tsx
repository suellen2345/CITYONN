import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { useCatalogCity } from '@/features/location/catalog-city';
import { mockCatalog } from '@/services/catalog/mock-catalog';
import { tokens } from '@/theme';
import type { City } from '@/types';

export function MoreScreen() {
  const router = useRouter();
  const { city, selectCity } = useCatalogCity();
  const [cities, setCities] = useState<readonly City[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [document, setDocument] = useState<'Política de privacidade' | 'Termos de uso'>();
  return (
    <CatalogScreen title="Mais" editorial>
      <View style={styles.group}>
        <SectionTitle compact title="Cidade selecionada" />
        <Text style={styles.copy}>
          {city.name} – {city.state}
        </Text>
        {cities ? (
          <>
            {cities.map((option) => (
              <CatalogAction
                key={option.id}
                label={option.name + ' – ' + option.state}
                loading={busy}
                onPress={async () => {
                  setBusy(true);
                  try {
                    const selected = await selectCity(option);
                    setError(!selected);
                    if (selected) setCities(undefined);
                  } catch {
                    setError(true);
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            ))}
            {!cities.length && <CatalogEmpty message="Nenhuma cidade disponível." />}
            <CatalogAction label="Cancelar" tone="text" onPress={() => setCities(undefined)} />
          </>
        ) : (
          <CatalogAction
            label="Escolher cidade"
            icon="map-pin"
            tone="neutral"
            loading={busy}
            onPress={async () => {
              setBusy(true);
              setError(false);
              try {
                setCities(await mockCatalog.listCities());
              } catch {
                setError(true);
              } finally {
                setBusy(false);
              }
            }}
          />
        )}
        {error && <CatalogEmpty message="Não foi possível carregar ou selecionar a cidade." />}
      </View>
      <View style={styles.business}>
        <SectionTitle compact title="Divulgue seu negócio" />
        <Text style={styles.copy}>
          A área empresarial está em preparação. Conheça os fluxos de demonstração.
        </Text>
        <CatalogAction
          label="Quero anunciar"
          icon="megaphone"
          onPress={() => router.push('/cadastro-de-empresa')}
        />
        <CatalogAction
          label="Área do anunciante"
          icon="briefcase"
          tone="neutral"
          onPress={() => router.push('/entrar')}
        />
      </View>
      <View style={styles.group}>
        <SectionTitle compact title="Informações" />
        <CatalogAction
          label="Ajuda e suporte"
          icon="circle-help"
          tone="neutral"
          onPress={() => router.push('/ajuda-e-suporte')}
        />
        <CatalogAction
          label="Sobre o CITYONN"
          icon="info"
          tone="neutral"
          onPress={() => router.push('/sobre')}
        />
        <CatalogAction
          label="Política de privacidade"
          tone="neutral"
          onPress={() => setDocument('Política de privacidade')}
        />
        <CatalogAction
          label="Termos de uso"
          tone="neutral"
          onPress={() => setDocument('Termos de uso')}
        />
        {document && (
          <View style={styles.business}>
            <SectionTitle compact title={document} />
            <CatalogEmpty message="O documento oficial ainda não está disponível no aplicativo." />
            <CatalogAction
              label="Fechar informação"
              tone="text"
              onPress={() => setDocument(undefined)}
            />
          </View>
        )}
      </View>
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  business: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
