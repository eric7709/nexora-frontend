'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { homeFor } from '@/features/auth/access';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';

/**
 * For pages meant for people who are not logged in. Someone logged in is sent to their own home.
 * Anyone else sees the children, or is sent to the login page when there are none.
 */
export default function GuestOnly({ children }: { children?: ReactNode }) {
  const router = useRouter();
  // Undefined until we can read localStorage, which only exists in the browser.
  const [hasToken, setHasToken] = useState<boolean>();

  useEffect(() => {
    setHasToken(!!(localStorage.getItem('accessToken') || localStorage.getItem('token')));
  }, []);

  // Ask the server only when there is a token: without one the request would reload the login page forever.
  const { data: staff, isError } = useCurrentStaff(hasToken === true);
  const home = hasToken && staff ? homeFor(staff.role) : undefined;
  const guest = hasToken === false || isError;
  const destination = home ?? (guest && !children ? '/login' : undefined);

  useEffect(() => {
    if (destination) router.replace(destination);
  }, [destination, router]);

  if (guest && children) return children;
  return (
    <p role="status" className="p-10 text-center text-[13px] text-[#5B6475]">
      Loading…
    </p>
  );
}
