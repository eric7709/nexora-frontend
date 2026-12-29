import { notFound } from 'next/navigation';
import PurchaseScreen from '@/screens/admin/materials/PurchaseScreen';

export const metadata = { title: 'Confirm purchase | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <PurchaseScreen id={id} />;
}
