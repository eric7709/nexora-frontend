'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { UseQueryResult } from '@tanstack/react-query';
import type { BatchResponse } from '@/features/batch/types';
import type { PageResponse } from '@/features/common/types';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import PendingBatchRows from './PendingBatchRows';
import type { PendingOrder } from './usePendingOrders';
import BatchStatusBadge from './BatchStatusBadge';
import CustomerLink from '@/shared/ui/CustomerLink';

const note = 'p-8 text-center text-[13px] text-[#8A94A6]';

interface Props {
  query: UseQueryResult<PageResponse<BatchResponse>, ApiError>;
  pending: PendingOrder[];
}

export default function BatchesTable({ query, pending }: Props) {
  const router = useRouter();
  const rows = query.data?.content ?? [];

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-[13px]">
          <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
            <tr>
              {['Batch', 'Order', 'Customer', 'Product', 'Produced', 'Status'].map((h) => (
                <th key={h} className="px-5 py-3 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF0F5]">
            <PendingBatchRows rows={pending} />
            {rows.map((b) => (
              <tr key={b.id} onClick={() => router.push(`/batches/${b.id}`)} className="cursor-pointer hover:bg-[#F8F9FF]">
                <td className="px-5 py-3 font-semibold text-[#14213D]">
                  <Link href={`/batches/${b.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">{b.batchNumber}</Link>
                </td>
                <td className="px-5 py-3">#{b.productionOrderId}</td>
                <td className="px-5 py-3"><CustomerLink id={b.customerId}>{b.customerName}</CustomerLink></td>
                <td className="px-5 py-3">
                  {b.productName}
                </td>
                <td className="px-5 py-3">{b.numberProduced ?? 0} of {b.quantity}</td>
                <td className="px-5 py-3"><BatchStatusBadge status={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {query.isPending && <p className={note}>Loading batches…</p>}
      {query.isError && <p role="alert" className={note}>{getApiErrorMessage(query.error)}</p>}
      {query.data && !rows.length && !pending.length && <p className={note}>No batches found.</p>}
    </>
  );
}
