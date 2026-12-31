import { useCan } from '@/features/auth/hooks/useCan';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { CARD } from './format';

export default function OrdersHeader({ total }: { total?: number }) {
  const can = useCan();
  return (
      <header className={`${CARD} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Orders</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">
            Track payments and delivery{total !== undefined && ` (${total} total)`}.
          </p>
        </div>
        {can('createOrder') && (<Link href="/orders/new" className="inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-[#2F5BEA] px-2.5 text-[11px] font-semibold text-white hover:bg-[#2449C4]">
          <Plus size={14} /> New order
        </Link>)}
      </header>
  );
}
