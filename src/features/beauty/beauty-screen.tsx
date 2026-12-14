import { StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { PriceText } from '@/components/price-text';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { useLaunchCatalog } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const RATING_FORMAT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1 });

export function BeautyScreen() {
  const catalog = useLaunchCatalog();
  const offers = catalog?.beautyOffers ?? [];

  return (
    <CatalogScreen title="Beleza" standalone>
      <VisualSelector
        label="Área de beleza"
        options={['Profissionais', 'Empresas']}
        variant="tabs"
      />
      <ShowcaseBanner
        title="Cuide de você!"
        description="Beleza e bem-estar em um só lugar."
        actionLabel="Ver ofertas →"
        symbol="✦"
      />
      <View style={styles.list}>
        <SectionTitle title="Empresas de Beleza" />
        {offers.length > 0 ? (
          offers.map(({ id, title, priceInCents, rating }) => {
            const initials = title
              .split(' ')
              .slice(0, 2)
              .map((word) => word.charAt(0))
              .join('');
            const ratingLabel = RATING_FORMAT.format(rating);

            return (
              <View key={id} style={styles.offer}>
                <View aria-hidden style={styles.avatar}>
                  <Text aria-hidden style={styles.initials}>
                    {initials}
                  </Text>
                </View>
                <View style={styles.details}>
                  <Text style={styles.name}>{title}</Text>
                  <PriceText priceInCents={priceInCents} />
                </View>
                <Text accessibilityLabel={`Avaliação ${ratingLabel} de 5`} style={styles.rating}>
                  <Text aria-hidden style={styles.star}>
                    ★
                  </Text>{' '}
                  {ratingLabel}
                </Text>
              </View>
            );
          })
        ) : (
          <CatalogEmpty loading={catalog === undefined} />
        )}
      </View>
      <ShowcaseBanner
        title="Eventos"
        description="Shows, Festas e Muito Mais!"
        symbol="✧"
        tone="events"
      />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: tokens.spacing.sm },
  offer: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
  },
  avatar: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.background,
    backgroundImage: tokens.gradients.media,
  },
  initials: { ...tokens.typography.emphasis, color: tokens.colors.textMuted },
  details: { flexGrow: 1, flexShrink: 1 },
  name: { ...tokens.typography.body, color: tokens.colors.text },
  rating: { ...tokens.typography.emphasis, color: tokens.colors.text },
  star: { color: tokens.colors.ratingStar },
});
