import { Suspense } from 'react';
import type { Metadata } from 'next';
import NewOrderScreen from '@/screens/admin/orders/NewOrderScreen';

export const metadata: Metadata = { title: 'New order | Nexora' };

export default function Page() {
  return (
    <Suspense>
      <NewOrderScreen />
    </Suspense>
  );
}
