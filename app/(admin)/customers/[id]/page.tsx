import { notFound } from 'next/navigation';
import CustomerDetailsScreen from '@/screens/admin/customers/CustomerDetailsScreen';

export const metadata = { title: 'Customer details | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <CustomerDetailsScreen id={id} />;
}
