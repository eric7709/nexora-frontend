'use client';

import {
useState,
type ReactNode
} from 'react';
import {
QueryClient,
QueryClientProvider
} from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Cached data shows at once. The live signal marks it stale when something changes;
            // the minute limit is the fallback if that connection is down.
            staleTime: 60_000,
            gcTime: 30 * 60_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>{children}</NuqsAdapter>
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
