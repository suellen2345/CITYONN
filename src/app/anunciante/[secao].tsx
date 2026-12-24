import { Redirect, useLocalSearchParams } from 'expo-router';
import { uuid } from '@/features/merchant/merchant-commercial';
import { isMerchantSection, MerchantAreaScreen } from '@/features/merchant/merchant-area';

export default function MerchantSectionRoute() {
  const { secao, id, situacao, salvo } = useLocalSearchParams<{
    secao: string;
    id?: string;
    situacao?: string;
    salvo?: string;
  }>();
  if (!isMerchantSection(secao) || (id !== undefined && !uuid(id)))
    return <Redirect href="/anunciante" />;
  return (
    <MerchantAreaScreen
      section={secao}
      content={id}
      attention={situacao === 'attention'}
      saved={salvo === '1'}
    />
  );
}
