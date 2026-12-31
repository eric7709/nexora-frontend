import { notFound } from 'next/navigation';
import BomDetailsScreen from '@/screens/admin/bom/BomDetailsScreen';

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ add?: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <BomDetailsScreen id={id} openAdd={(await searchParams).add === '1'} />;
}
