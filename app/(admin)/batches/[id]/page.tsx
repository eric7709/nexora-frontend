import { notFound } from 'next/navigation';
import BatchDetailsScreen from '@/screens/admin/batches/BatchDetailsScreen';

export const metadata = { title: 'Batch details | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <BatchDetailsScreen id={id} />;
}
