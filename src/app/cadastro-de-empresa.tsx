import { Redirect } from 'expo-router';

export default function MerchantRegistrationRoute() {
  return <Redirect href={{ pathname: '/anunciante/[secao]', params: { secao: 'cadastro' } }} />;
}
