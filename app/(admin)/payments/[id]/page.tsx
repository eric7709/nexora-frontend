import { notFound } from 'next/navigation';
import RecordPaymentScreen from '@/screens/admin/payments/RecordPaymentScreen';

export const metadata = { title: 'Record payment | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <RecordPaymentScreen id={id} />;
}
