import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { BrandLogo } from '@/components/brand-logo';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';

import {
  exchangeMerchantCode,
  MIN_PASSWORD_LENGTH,
  recoveryClient,
  withoutCallbackParameters,
} from './merchant-auth';
import { MerchantPasswordField } from './merchant-fields';

export function MerchantCallbackScreen({ recovery = false }: { recovery?: boolean }) {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string; error_code?: string }>();
  const initial = useRef(params);
  const exchange = useRef<Promise<boolean> | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'invalid' | 'changed'>('loading');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (!exchange.current) {
      const { code, error_code } = initial.current;
      withoutCallbackParameters(recovery ? '/auth/reset-password' : '/auth/callback');
      exchange.current =
        typeof code === 'string' && !error_code
          ? exchangeMerchantCode(code, recovery).catch(() => false)
          : Promise.resolve(false);
    }
    void exchange.current.then((valid) => {
      if (!active) return;
      if (valid && !recovery) router.replace('/anunciante');
      else setState(valid ? 'ready' : 'invalid');
    });
    return () => {
      active = false;
    };
  }, [recovery, router]);

  async function changePassword() {
    if (!recoveryClient || state !== 'ready' || busy) return;
    if ([...password].length < MIN_PASSWORD_LENGTH) {
      return setMessage('Use pelo menos 12 caracteres na senha.');
    }
    if (password !== confirmation) return setMessage('As senhas precisam ser iguais.');
    setBusy(true);
    setMessage('');
    try {
      const { error } = await recoveryClient.auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setConfirmation('');
      setState('changed');
      await recoveryClient.auth.signOut({ scope: 'local' });
    } catch {
      setMessage('Não foi possível concluir. Tente novamente ou solicite um novo link.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <CatalogScreen title={recovery ? 'Redefinir senha' : 'Confirmar e-mail'} showBack editorial>
      <BrandLogo />
      {state === 'loading' && <CatalogEmpty message="Validando o link…" />}
      {state === 'invalid' && (
        <>
          <CatalogEmpty message="Este link não pôde ser validado. Abra o link original no navegador ou aplicativo em que você iniciou o processo." />
          <CatalogAction
            label={recovery ? 'Solicitar novo link' : 'Voltar para entrar'}
            onPress={() => router.replace(recovery ? '/auth/recuperar' : '/entrar')}
          />
        </>
      )}
      {state === 'ready' && (
        <>
          <MerchantPasswordField
            label="Nova senha (mínimo de 12 caracteres)"
            autoComplete="new-password"
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
          />
          <MerchantPasswordField
            label="Confirme a nova senha"
            autoComplete="new-password"
            autoCapitalize="none"
            value={confirmation}
            onChangeText={setConfirmation}
          />
          {message && <CatalogEmpty message={message} />}
          <CatalogAction
            label="Salvar nova senha"
            loading={busy}
            onPress={() => void changePassword()}
          />
        </>
      )}
      {state === 'changed' && (
        <>
          <CatalogEmpty message="Senha atualizada. Você já pode entrar com a nova senha." />
          <CatalogAction label="Entrar" onPress={() => router.replace('/entrar')} />
        </>
      )}
      <CatalogAction
        label="Voltar ao CITYONN"
        icon="home"
        tone="text"
        onPress={() => router.dismissTo('/home')}
      />
    </CatalogScreen>
  );
}
