import { useLocalSearchParams } from 'expo-router';

import { ServiceDetailScreen } from '@/features/business/service-detail-screen';

export default function ServiceRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <ServiceDetailScreen id={typeof id === 'string' ? id : ''} />;
}
