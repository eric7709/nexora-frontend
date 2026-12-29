import { Suspense } from 'react';
import type { Metadata } from 'next';
import CustomersScreen from '@/screens/admin/customers/CustomersScreen';

export const metadata: Metadata = { title: 'Customers | Nexora' };

export default function CustomersPage() {
  return (
    <Suspense>
      <CustomersScreen />
    </Suspense>
  );
}
