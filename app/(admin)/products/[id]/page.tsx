import { notFound } from 'next/navigation';
import ProductDetailsScreen from '@/screens/admin/products/ProductDetailsScreen';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <ProductDetailsScreen id={id} />;
}
