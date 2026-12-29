import type { Metadata } from 'next';
import GuestOnly from '@/screens/auth/GuestOnly';
import LoginScreen from '@/screens/auth/LoginScreen';

export const metadata: Metadata = { title: 'Log in | Nexora' };

export default function LoginPage() {
  return (
    <GuestOnly>
      <LoginScreen />
    </GuestOnly>
  );
}
