import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

export function useSignOut() {
  const router = useRouter();
  const client = useQueryClient();
  return () => {
    ['accessToken', 'refreshToken', 'token', 'role'].forEach((k) => localStorage.removeItem(k));
    client.clear();
    router.replace('/login');
  };
}
