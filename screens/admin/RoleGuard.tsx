'use client';
import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { canVisit, homeFor } from '@/features/auth/access';
import { useLiveUpdates } from '@/shared/utils/useLiveUpdates';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';

/** Renders a page only once we know this role may see it. */
export default function RoleGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useLiveUpdates();
  const { data: staff, isError } = useCurrentStaff();
  const allowed = !!staff && canVisit(staff.role, pathname);
  const home = staff && homeFor(staff.role);

  useEffect(() => {
    if (isError) router.replace('/login');
    else if (home && !allowed && home !== pathname) router.replace(home);
  }, [isError, home, allowed, pathname, router]);

  if (allowed) return children;
  return (
    <p role="status" className="p-10 text-center text-[13px] text-[#5B6475]">
      {staff && home === pathname ? 'There are no pages for your role yet.' : 'Checking access…'}
    </p>
  );
}
