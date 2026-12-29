import { notFound } from 'next/navigation';
import ProductionDetailsScreen from '@/screens/admin/productions/ProductionDetailsScreen';

export const metadata = { title: 'Production details | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <ProductionDetailsScreen id={id} />;
}
