'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { canVisit } from '@/features/auth/access';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';

/** A customer's name, linked to their details for roles that may open the Customers pages. */
export default function CustomerLink({ id, children }: { id?: number | null; children: ReactNode }) {
  const role = useCurrentStaff().data?.role;
  if (!id || !role || !canVisit(role, '/customers')) return <>{children}</>;
  return (
    // Stops the click so a clickable table row does not also open.
    <Link href={`/customers/${id}`} onClick={(e) => e.stopPropagation()}
      className="relative z-10 text-[#2F5BEA] hover:underline">
      {children}
    </Link>
  );
}
