import GuestOnly from '@/screens/auth/GuestOnly';

/** Sends visitors to the login page, and logged-in staff to their own home page. */
export default function HomePage() {
  return <GuestOnly />;
}
