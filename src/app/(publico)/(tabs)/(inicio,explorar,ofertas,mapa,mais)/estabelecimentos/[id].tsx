import { useLocalSearchParams } from 'expo-router';

import { EstablishmentDetailScreen } from '@/features/categories/establishment-detail-screen';

export default function EstablishmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EstablishmentDetailScreen id={id} />;
}
