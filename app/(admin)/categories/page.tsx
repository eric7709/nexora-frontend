import { Suspense } from 'react';
import type { Metadata } from 'next';
import CategoriesScreen from '@/screens/admin/categories/CategoriesScreen';

export const metadata: Metadata = { title: 'Categories | Nexora' };

export default function CategoriesPage() {
  return (
    <Suspense>
      <CategoriesScreen />
    </Suspense>
  );
}
