import { Suspense } from 'react';
import type { Metadata } from 'next';
import WorkOrdersScreen from '@/screens/admin/work-orders/WorkOrdersScreen';

export const metadata: Metadata = { title: 'Work orders | Nexora' };

export default function Page() {
  return (
    <Suspense>
      <WorkOrdersScreen />
    </Suspense>
  );
}
