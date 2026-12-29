import { Suspense } from 'react';
import MaterialsScreen from '@/screens/admin/materials/MaterialsScreen';

export const metadata = { title: 'Materials | Nexora' };

export default function Page() {
  return <Suspense><MaterialsScreen /></Suspense>;
}
