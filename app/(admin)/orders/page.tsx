import { Suspense } from 'react';
import type { Metadata } from 'next';
import OrdersScreen from '@/screens/admin/orders/OrdersScreen';

export const metadata: Metadata = { title: 'Orders | Nexora' };

export default function Page() {
  return (
    <Suspense>
      <OrdersScreen />
    </Suspense>
  );
}
