import { Suspense } from 'react';
import BomScreen from '@/screens/admin/bom/BomScreen';

export const metadata = { title: 'Bill of materials | Nexora' };

export default function Page() {
  return <Suspense><BomScreen /></Suspense>;
}
