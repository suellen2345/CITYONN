import { StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon } from '@/components/app-icon';
import { PriceText } from '@/components/price-text';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { CATEGORY_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useLaunchCatalog } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const RATING_FORMAT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1 });

export function CategoryScreen({ slug }: { slug: string }) {
  const catalog = useLaunchCatalog();
  const page = catalog?.categoryPages.find((entry) => entry.slug === slug);

  if (!page) {
    return (
      <CatalogScreen title="Categorias">
        <CatalogEmpty loading={catalog === undefined} />
      </CatalogScreen>
    );
  }

  const { category, banner, offers, sectionTitle, footer } = page;

  return (
    <CatalogScreen title={category.name}>
      <VisualSelector
        key={category.id}
        label={category.name}
        options={['Profissionais', 'Empresas']}
        variant="tabs"
      />
      <ShowcaseBanner
        title={banner.title}
        description={banner.description}
        actionLabel="Ver ofertas →"
        icon={banner.icon}
        photo={CATEGORY_PHOTOS[category.id]}
      />
      <View style={styles.list}>
        <SectionTitle title={sectionTitle ?? 'Empresas em destaque'} />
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
                <View
                  accessibilityLabel={`Avaliação ${ratingLabel} de 5`}
                  accessible
                  style={styles.rating}
                >
                  <AppIcon name="star" size={14} color={tokens.colors.ratingStar} />
                  <Text style={styles.ratingText}>{ratingLabel}</Text>
                </View>
              </View>
            );
          })
        ) : (
          <CatalogEmpty loading={false} />
        )}
      </View>
      <ShowcaseBanner
        title={footer?.title ?? `Destaques de ${category.name}`}
        description={footer?.description ?? 'Conheça mais ofertas desta categoria.'}
        icon="sparkles"
        photo={footer ? SHOWCASE_PHOTOS.concert : undefined}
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
  rating: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  ratingText: { ...tokens.typography.emphasis, color: tokens.colors.text },
});
