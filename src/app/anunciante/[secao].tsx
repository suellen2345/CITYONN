import { Redirect, useLocalSearchParams } from 'expo-router';
import { isMerchantSection, MerchantAreaScreen } from '@/features/merchant/merchant-area';

export default function MerchantSectionRoute() {
  const { secao } = useLocalSearchParams<{ secao: string }>();
  if (!isMerchantSection(secao)) return <Redirect href="/anunciante" />;
  return <MerchantAreaScreen section={secao} />;
}
