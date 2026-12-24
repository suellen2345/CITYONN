import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { merchantClient } from './merchant-auth';

const SessionContext = createContext<Session | null | undefined>(undefined);

export function MerchantSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(
    merchantClient ? undefined : null,
  );
  useEffect(() => {
    const client = merchantClient;
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_event, next) => setSession(next));
    const updateRefresh = (active: boolean) => {
      if (active) void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    };
    if (Platform.OS === 'web') return () => data.subscription.unsubscribe();

    updateRefresh(AppState.currentState === 'active');
    const subscription = AppState.addEventListener('change', (state) =>
      updateRefresh(state === 'active'),
    );
    return () => {
      data.subscription.unsubscribe();
      subscription.remove();
      updateRefresh(false);
    };
  }, []);

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useMerchantSession() {
  return useContext(SessionContext);
}
