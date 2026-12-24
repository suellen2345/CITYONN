import { createClient, navigatorLock, processLock } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { catalogEnv } from '@/config/env';

import { sessionStorage } from './session-storage';

const options = {
  flowType: 'pkce',
  detectSessionInUrl: false,
  autoRefreshToken: Platform.OS === 'web',
  lock: Platform.OS === 'web' ? navigatorLock : processLock,
} as const;

const { url, key } = catalogEnv;
export const merchantClient =
  url && key
    ? createClient(url, key, {
        auth: { ...options, storageKey: 'cityonn-merchant-v1', storage: sessionStorage },
      })
    : undefined;

const recoveryStorageKey = 'cityonn-recovery-v1';
const recoveryMemory = new Map<string, string>();
export const recoveryClient =
  url && key
    ? createClient(url, key, {
        auth: {
          ...options,
          autoRefreshToken: false,
          storageKey: recoveryStorageKey,
          storage: {
            getItem: (key) =>
              key === recoveryStorageKey
                ? (recoveryMemory.get(key) ?? null)
                : sessionStorage.getItem(key),
            setItem: (key, value) => {
              if (key !== recoveryStorageKey) return sessionStorage.setItem(key, value);
              recoveryMemory.set(key, value);
            },
            removeItem: (key) => {
              if (key !== recoveryStorageKey) return sessionStorage.removeItem(key);
              recoveryMemory.delete(key);
            },
          },
        },
      })
    : undefined;

export const MIN_PASSWORD_LENGTH = 12;
export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const validName = (value: string) =>
  value.length > 0 &&
  [...value].length <= 120 &&
  ![...value].some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || (code >= 127 && code <= 159);
  });

export function emailRedirect(path: '/auth/callback' | '/auth/reset-password') {
  if (Platform.OS !== 'web') return 'frontend://' + path;
  const origin = globalThis.location?.origin;
  if (origin !== 'http://localhost:3000') {
    throw new Error('Origem Web indisponível para links de autenticação.');
  }
  return origin + path;
}

export function withoutCallbackParameters(path: string) {
  if (Platform.OS === 'web') globalThis.history.replaceState(globalThis.history.state, '', path);
}

export async function exchangeMerchantCode(code: string, recovery: boolean) {
  const client = recovery ? recoveryClient : merchantClient;
  if (!client || !/^[0-9a-f-]{36}$/i.test(code)) return false;
  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email_confirmed_at) return false;
  if (('redirectType' in data && data.redirectType === 'recovery') !== recovery) {
    await client.auth.signOut({ scope: 'local' });
    return false;
  }
  return true;
}
