import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogScreen } from '@/components/catalog-screen';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import { useCatalogCity } from '@/features/location/catalog-city';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { addCards, projectCoupon } from '@/services/catalog/remote-projections';
import { resolveCoupon } from '@/services/catalog/publication-details';
import { tokens } from '@/theme';

import { copyCouponCode } from './coupon-code-copy';
import { PublicationLine, PublicationUnavailable, publicationDate } from './publication-ui';

export function CouponDetailScreen({
  id,
  fromSearch = false,
}: {
  id: string;
  fromSearch?: boolean;
}) {
  const { city, catalog } = useCatalogCity();
  const navigation = useBusinessNavigation(city.id, fromSearch);
  const remote = usePublicCatalogQuery('get_coupon_v1', { p_city_id: city.id, p_coupon_id: id });
  if ((remote.fetchStatus !== 'idle' && !remote.data) || remote.isError)
    return (
      <CatalogScreen title="Cupom" showBack editorial>
        <CatalogQueryState query={remote} />
      </CatalogScreen>
    );
  const detail = resolveCoupon(
    remote.data
      ? { ...addCards(catalog, [remote.data]), coupons: [projectCoupon(remote.data)] }
      : catalog,
    id,
  );
  if (!detail) return <PublicationUnavailable title="Cupom indisponível" />;
  const { coupon, business } = detail;
  return (
    <CatalogScreen title={coupon.name} subtitle={city.name + ' – ' + city.state} showBack editorial>
      <View style={styles.ticket}>
        <AppIcon name="ticket" color={tokens.colors.attention} />
        <Text style={styles.benefit}>{coupon.benefit}</Text>
        <Text style={styles.copy}>{business.profile.name}</Text>
        {coupon.demo && <Text style={styles.copy}>Cupom fictício de demonstração</Text>}
      </View>
      <PublicationLine label="Início" value={publicationDate(coupon.startsAt, city.timezone)} />
      <PublicationLine label="Válido até" value={publicationDate(coupon.endsAt, city.timezone)} />
      <PublicationLine label="Sobre o benefício" value={coupon.description} />
      <PublicationLine label="Condições" value={coupon.conditions} />
      <PublicationLine
        label="Como usar"
        value={coupon.instructions || 'Consulte o anunciante para confirmar como usar o benefício.'}
      />
      {!!coupon.code?.trim() && (
        <CouponCode key={coupon.id + ':' + coupon.code} code={coupon.code} />
      )}
      <CatalogAction
        label="Ver anunciante"
        tone="neutral"
        style={styles.inline}
        onPress={() => navigation.profile(business.profile.id)}
      />
    </CatalogScreen>
  );
}

function CouponCode({ code }: { code: string }) {
  const [feedback, setFeedback] = useState('');
  const canCopy =
    Platform.OS === 'web' && typeof navigator !== 'undefined' && !!navigator.clipboard?.writeText;
  return (
    <View style={styles.ticket}>
      <Text style={styles.copy}>Código do cupom</Text>
      <Text selectable style={styles.benefit}>
        {code}
      </Text>
      {canCopy && (
        <CatalogAction
          label="Copiar código"
          tone="neutral"
          style={styles.inline}
          onPress={async () => {
            setFeedback('');
            const copied = await copyCouponCode(code, navigator.clipboard);
            setFeedback(
              copied
                ? 'Código copiado.'
                : 'Não foi possível copiar. Você pode selecionar o código acima.',
            );
          }}
        />
      )}
      {!!feedback && (
        <Text accessibilityLiveRegion="polite" style={styles.copy}>
          {feedback}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.lg,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
    borderLeftWidth: 2,
    borderLeftColor: tokens.colors.attention,
  },
  benefit: { ...tokens.typography.heading, color: tokens.colors.attention },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  inline: { alignSelf: 'flex-start' },
});
