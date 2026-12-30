import { Redirect, useLocalSearchParams } from 'expo-router';
import { uuid } from '@/features/merchant/merchant-commercial';
import { isContentKind, isSituation } from '@/features/merchant/merchant-content';
import { isRegistrationStep } from '@/features/merchant/merchant-registration';
import { isMerchantSection, MerchantAreaScreen } from '@/features/merchant/merchant-area';

export default function MerchantSectionRoute() {
  const { secao, id, situacao, tipo, etapa, salvo } = useLocalSearchParams<{
    secao: string;
    id?: string;
    situacao?: string;
    salvo?: string;
    tipo?: string;
    etapa?: string;
  }>();
  if (!isMerchantSection(secao) || (id !== undefined && !uuid(id)))
    return <Redirect href="/anunciante" />;
  return (
    <MerchantAreaScreen
      section={secao}
      content={id}
      initialSituation={isSituation(situacao) ? situacao : undefined}
      initialKind={isContentKind(tipo) ? tipo : undefined}
      initialStep={isRegistrationStep(etapa) ? etapa : undefined}
      saved={salvo === '1'}
    />
  );
}
