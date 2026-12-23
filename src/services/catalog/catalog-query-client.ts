import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';
import { isApiError } from '@/services/api/errors';

export const catalogQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: process.env.NODE_ENV === 'test' ? Infinity : 5 * 60_000,
      retry: (count, error) =>
        count < 1 &&
        (!isApiError(error) ||
          error.kind === 'network' ||
          error.kind === 'timeout' ||
          (error.kind === 'http' && (error.status ?? 0) >= 500)),
    },
  },
});

export function observeCatalogLifecycle() {
  if (Platform.OS === 'web') {
    const reconnect = () => onlineManager.setOnline(true);
    const disconnect = () => onlineManager.setOnline(false);
    window.addEventListener('online', reconnect);
    window.addEventListener('offline', disconnect);
    return () => {
      window.removeEventListener('online', reconnect);
      window.removeEventListener('offline', disconnect);
    };
  }
  const listener = AppState.addEventListener('change', (state) => {
    focusManager.setFocused(state === 'active');
  });
  return () => listener.remove();
}
