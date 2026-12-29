import { Suspense } from 'react';
import FundsScreen from '@/screens/admin/funds/FundsScreen';

export const metadata = { title: 'Fund releases | Nexora' };

export default function Page() {
  return <Suspense><FundsScreen /></Suspense>;
}
