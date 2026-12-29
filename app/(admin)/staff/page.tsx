import type { Metadata } from 'next';
import StaffScreen from '@/screens/admin/staff/StaffScreen';

export const metadata: Metadata = { title: 'Staff | Nexora' };

export default function StaffPage() {
  return <StaffScreen />;
}
