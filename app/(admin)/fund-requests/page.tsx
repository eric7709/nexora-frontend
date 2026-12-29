import { Suspense } from 'react';
import type { Metadata } from 'next';
import FundRequestsScreen from '@/screens/admin/fundRequests/FundRequestsScreen';

export const metadata: Metadata = { title: 'Fund requests | Nexora' };

export default function FundRequestsPage() {
  return (
    <Suspense>
      <FundRequestsScreen />
    </Suspense>
  );
}
