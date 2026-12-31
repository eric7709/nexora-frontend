'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCan } from '@/features/auth/hooks/useCan';
import Button from '@/shared/ui/Button';
import type { UseQueryResult } from '@tanstack/react-query';
import type { PageResponse } from '@/features/common/types';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import { money, ACTION_WIDTH } from './format';
import CustomerLink from '@/shared/ui/CustomerLink';

export default function OrdersTable({ query }: { query: UseQueryResult<PageResponse<ProductionOrderResponseDTO>, ApiError> }) {
  const router = useRouter();
  const can = useCan();
  const rows = query.data?.content ?? [];

  return (
    <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Order', 'Customer', 'Product', 'Total', 'Balance', 'Action'].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {rows.map((o) => (
                <tr key={o.id} onClick={() => router.push(`/orders/${o.id}`)} title={o.orderStatus === 'REJECTED' ? 'Rejected order' : undefined}
                  className={`cursor-pointer ${o.orderStatus === 'REJECTED' ? 'bg-[#FEF3F2] hover:bg-[#FEE4E2]' : 'hover:bg-[#F8F9FF]'}`}>
                  <td className="px-5 py-3 font-semibold text-[#14213D]">
                    <Link href={`/orders/${o.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">#{o.id}</Link>
                    {o.orderStatus === 'REJECTED' && <span className="sr-only"> (rejected)</span>}
                  </td>
                  <td className="px-5 py-3">
                    <CustomerLink id={o.customerId}>{o.customerName}</CustomerLink>
                    {o.mdCustomer && <span className="ml-2 rounded bg-[#FFF4E5] px-1.5 py-0.5 text-[10px] font-bold text-[#B54708]">MD</span>}
                  </td>
                  <td className="px-5 py-3 text-[#5B6475]">
                    {o.items[0]?.productName}
                  </td>
                  <td className="px-5 py-3 font-semibold">{money(o.total)}</td>
                  <td className="px-5 py-3">{money(o.balance)}</td>
                  <td className="px-5 py-3">
                    {o.orderStatus === 'REJECTED' ? (
                      <Button size="sm" variant="danger" className={ACTION_WIDTH} disabled onClick={(e) => e.stopPropagation()}>Rejected</Button>
                    ) : o.paymentStatus === 'PAID' ? (
                      <Button size="sm" variant="success" className={ACTION_WIDTH} disabled onClick={(e) => e.stopPropagation()}>Paid</Button>
                    ) : can('recordPayment') ? (
                      <Button size="sm" className={ACTION_WIDTH}
                        onClick={(e) => { e.stopPropagation(); router.push(`/payments/${o.id}`); }}>
                        Add payment
                      </Button>
                    ) : <span className="text-[#8A94A6]">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {query.isPending && <p className="p-8 text-center text-[13px] text-[#8A94A6]">Loading orders…</p>}
        {query.isError && <p role="alert" className="p-8 text-center text-[13px] text-[#B42318]">{getApiErrorMessage(query.error)}</p>}
        {query.data && !rows.length && <p className="p-8 text-center text-[13px] text-[#8A94A6]">No orders found.</p>}
    </>
  );
}