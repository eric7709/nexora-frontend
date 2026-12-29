import { Suspense } from 'react';
import type { Metadata } from 'next';
import CompaniesScreen from '@/screens/admin/companies/CompaniesScreen';

export const metadata: Metadata = { title: 'Companies | Nexora' };

export default function CompaniesPage() {
  return (
    <Suspense>
      <CompaniesScreen />
    </Suspense>
  );
}
