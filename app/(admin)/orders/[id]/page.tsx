import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OrderDetailsScreen from '@/screens/admin/orders/OrderDetailsScreen';

export const metadata: Metadata = { title: 'Order details | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <OrderDetailsScreen id={id} />;
}
