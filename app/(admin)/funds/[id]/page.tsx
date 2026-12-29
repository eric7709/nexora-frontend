import { notFound } from 'next/navigation';
import FundRespondScreen from '@/screens/admin/funds/FundRespondScreen';

export const metadata = { title: 'Send funds | Nexora' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  return <FundRespondScreen id={id} />;
}
