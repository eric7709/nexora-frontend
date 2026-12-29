import { Suspense } from 'react';
import type { Metadata } from 'next';
import ProductsScreen from '@/screens/admin/products/ProductsScreen';

export const metadata: Metadata = { title: 'Products | Nexora' };

export default function ProductsPage() {
  return (
    <Suspense>
      <ProductsScreen />
    </Suspense>
  );
}
