'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';

function notifyError(error: unknown, scope: 'query' | 'mutation') {
  // 401s are handled by the auth flow (redirect to login); don't double-toast them.
  if (error instanceof ApiError && error.status === 401) return;
  const message =
    error instanceof Error
      ? error.message
      : `Failed to ${scope === 'mutation' ? 'save changes' : 'load data'}. Please try again.`;
  toast.error(message);
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => notifyError(error, 'query'),
        }),
        mutationCache: new MutationCache({
          onError: (error) => notifyError(error, 'mutation'),
        }),
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
