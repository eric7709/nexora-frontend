'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCan } from '@/features/auth/hooks/useCan';
import type { UseQueryResult } from '@tanstack/react-query';
import type { PageResponse } from '@/features/common/types';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import { PROCESS, TONE, money, processTone, text } from './format';

export default function OrdersTable({ query }: { query: UseQueryResult<PageResponse<ProductionOrderResponseDTO>, ApiError> }) {
  const router = useRouter();
  const rows = query.data?.content ?? [];
  const canPay = useCan()('recordPayment');

  return (
    <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Order', 'Customer', 'Product', 'Total', 'Balance', 'Payment', 'Status', ...(canPay ? ['Action'] : [])].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {rows.map((o) => (
                <tr key={o.id} onClick={() => router.push(`/orders/${o.id}`)} className="cursor-pointer hover:bg-[#F8F9FF]">
                  <td className="px-5 py-3 font-semibold text-[#14213D]">
                    <Link href={`/orders/${o.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">#{o.id}</Link>
                  </td>
                  <td className="px-5 py-3">
                    {o.customerName}
                    {o.mdCustomer && <span className="ml-2 rounded bg-[#FFF4E5] px-1.5 py-0.5 text-[10px] font-bold text-[#B54708]">MD</span>}
                  </td>
                  <td className="px-5 py-3 text-[#5B6475]">
                    {o.items[0]?.productName}
                  </td>
                  <td className="px-5 py-3 font-semibold">{money(o.total)}</td>
                  <td className="px-5 py-3">{money(o.balance)}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${TONE[o.paymentStatus]}`}>{text(o.paymentStatus)}</span>
                    {o.receiptUrl && (
                      <a href={o.receiptUrl} onClick={(e) => e.stopPropagation()} target="_blank" rel="noreferrer" className="ml-2 text-[11px] font-semibold text-[#2F5BEA] hover:underline">
                        Receipt
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-bold ${processTone(o.orderStatus)}`}>
                      {PROCESS[o.orderStatus]}
                    </span>
                  </td>
                  {canPay && (
                    <td className="px-5 py-3">
                      {o.balance > 0 && o.orderStatus !== 'REJECTED' && (
                        <Link href={`/payments/${o.id}`} onClick={(e) => e.stopPropagation()}
                          className="inline-block whitespace-nowrap rounded-lg bg-[#2F5BEA] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#244BD0]">
                          Make payment
                        </Link>
                      )}
                    </td>
                  )}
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