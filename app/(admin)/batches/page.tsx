import { Suspense } from 'react';
import BatchesScreen from '@/screens/admin/batches/BatchesScreen';

export const metadata = { title: 'Batches | Nexora' };

export default function Page() {
  return <Suspense><BatchesScreen /></Suspense>;
}
