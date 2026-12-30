import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { BrandLogo } from '@/components/brand-logo';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { tokens } from '@/theme';

import {
  emailRedirect,
  merchantClient,
  MIN_PASSWORD_LENGTH,
  recoveryClient,
  validEmail,
  validName,
} from './merchant-auth';
import { MerchantField, MerchantPasswordField } from './merchant-fields';
import { useMerchantSession } from './merchant-session';

const titles = {
  login: 'Entrar',
  signup: 'Criar conta',
  recovery: 'Recuperar senha',
};

export function MerchantFormScreen({ mode = 'login' }: { mode?: keyof typeof titles }) {
  const router = useRouter();
  const session = useMerchantSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const client = merchantClient;
    const address = email.trim();
    const fullName = name.trim();
    if (!client || busy) return;
    if (!validEmail(address)) return setMessage('Informe um e-mail válido.');
    if (mode === 'signup' && !validName(fullName)) {
      return setMessage('Informe seu nome com até 120 caracteres.');
    }
    if (mode === 'signup' && [...password].length < MIN_PASSWORD_LENGTH) {
      return setMessage('Use pelo menos 12 caracteres na senha.');
    }
    if (mode === 'login' && !password) return setMessage('Informe sua senha.');

    setBusy(true);
    setMessage('');
    try {
      if (mode === 'recovery') {
        if (!recoveryClient) return;
        const { error } = await recoveryClient.auth.resetPasswordForEmail(address, {
          redirectTo: emailRedirect('/auth/reset-password'),
        });
        if (error && (error.status === 0 || (error.status ?? 0) >= 500)) throw error;
        setSent(true);
      } else if (mode === 'signup') {
        const { error } = await client.auth.signUp({
          email: address,
          password,
          options: {
            emailRedirectTo: emailRedirect('/auth/callback'),
            data: { full_name: fullName },
          },
        });
        if (error && (error.code === 'weak_password' || (error.status ?? 0) >= 500)) throw error;
        setSent(true);
      } else {
        const { error } = await client.auth.signInWithPassword({ email: address, password });
        if (error?.code === 'email_not_confirmed') {
          setMessage('Confirme seu e-mail pelo link recebido antes de entrar.');
        } else if (error?.status === 429) {
          setMessage('Muitas tentativas. Aguarde antes de tentar novamente.');
        } else if (error?.code === 'invalid_credentials') {
          setMessage('Confira o e-mail e a senha e tente novamente.');
        } else if (error) throw error;
      }
    } catch {
      setMessage('Não foi possível concluir agora. Tente novamente.');
    } finally {
      setPassword('');
      setBusy(false);
    }
  }

  if (session?.user.email_confirmed_at && mode !== 'recovery')
    return <Redirect href="/anunciante" />;
  return (
    <CatalogScreen
      title={
        sent ? (mode === 'signup' ? 'Confirme seu e-mail' : 'Confira seu e-mail') : titles[mode]
      }
      showBack
      editorial
    >
      <BrandLogo />
      {!merchantClient ? (
        <CatalogEmpty message="A área do anunciante está indisponível neste ambiente." />
      ) : session === undefined ? (
        <ActivityIndicator accessibilityLabel="Restaurando sessão" color={tokens.colors.primary} />
      ) : sent ? (
        <>
          <CatalogEmpty
            message={
              mode === 'signup'
                ? 'Se o endereço puder ser cadastrado, você receberá um link para confirmar o e-mail. Verifique também o spam.'
                : 'Se houver uma conta para esse endereço, você receberá um link para redefinir a senha.'
            }
          />
          <CatalogAction label="Voltar para entrar" onPress={() => router.replace('/entrar')} />
        </>
      ) : (
        <>
          <CatalogEmpty
            message={
              {
                login: 'Acesse sua conta para cuidar do seu negócio no CITYONN.',
                signup: 'Crie sua conta e confirme o e-mail para cadastrar seu negócio.',
                recovery: 'Informe o e-mail da sua conta para receber um link de recuperação.',
              }[mode]
            }
          />
          {mode === 'signup' && (
            <MerchantField
              label="Seu nome"
              value={name}
              onChangeText={setName}
              autoComplete="name"
            />
          )}
          <MerchantField
            label="E-mail"
            placeholder="voce@exemplo.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          {mode !== 'recovery' && (
            <MerchantPasswordField
              label={mode === 'signup' ? 'Senha (mínimo de 12 caracteres)' : 'Senha'}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          )}
          {message && <CatalogEmpty message={message} />}
          <CatalogAction
            label={mode === 'recovery' ? 'Enviar link' : titles[mode]}
            loading={busy}
            onPress={() => void submit()}
          />
          {mode === 'login' && (
            <>
              <CatalogAction
                label="Esqueci minha senha"
                tone="text"
                disabled={busy}
                onPress={() => router.push('/auth/recuperar')}
              />
              <CatalogAction
                label="Criar conta"
                tone="row"
                disabled={busy}
                onPress={() => router.push('/auth/criar-conta')}
              />
            </>
          )}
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
