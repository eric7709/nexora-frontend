import { Suspense } from 'react';
import ProductionsScreen from '@/screens/admin/productions/ProductionsScreen';

export const metadata = { title: 'Productions | Nexora' };

export default function Page() {
  return <Suspense><ProductionsScreen /></Suspense>;
}
