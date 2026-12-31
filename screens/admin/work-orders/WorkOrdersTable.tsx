'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import Button from '@/shared/ui/Button';
import { workOrderApi } from '@/shared/api/productionApi';
import type { PageResponse } from '@/features/common/types';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import type { WorkOrderResponse } from '@/features/workOrder/types';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import { PROCESS, processTone, text, ACTION_WIDTH } from '../orders/format';
import { day } from './format';
import CustomerLink from '@/shared/ui/CustomerLink';

interface Props {
  query: UseQueryResult<PageResponse<ProductionOrderResponseDTO>, ApiError>;
  onCreate: (orderId: number) => void;
}

const note = 'p-8 text-center text-[13px] text-[#8A94A6]';
const badge = 'whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-bold';

export default function WorkOrdersTable({ query, onCreate }: Props) {
  const can = useCan();
  const router = useRouter();
  const rows = query.data?.content ?? [];
  // Each order has at most one work order, so look it up for the rows on screen.
  const workOrders = useQueries({
    queries: rows.map((o) => ({
      queryKey: ['work-orders', { productionOrderId: o.id }],
      queryFn: (): Promise<PageResponse<WorkOrderResponse>> => workOrderApi.search({ productionOrderId: o.id }),
    })),
  });

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
            <tr>
              {['Order', 'Customer', 'Product', 'Current process', 'Delivery status', 'Production dates', 'Work order'].map((h) => (
                <th key={h} className="px-5 py-3 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF0F5]">
            {rows.map((o, i) => {
              const lookup = workOrders[i];
              const work = lookup?.data?.content[0];
              const href = work ? `/work-orders/${work.id}` : `/orders/${o.id}`;

              return (
                <tr key={o.id} onClick={() => router.push(href)} className="cursor-pointer hover:bg-[#F8F9FF]">
                  <td className="px-5 py-3 font-semibold text-[#14213D]">
                    <Link href={href} onClick={(e) => e.stopPropagation()} className="hover:underline">#{o.id}</Link>
                  </td>
                  <td className="px-5 py-3"><CustomerLink id={o.customerId}>{o.customerName}</CustomerLink></td>
                  <td className="px-5 py-3">{[...new Set(o.items.map((item) => item.productName))].join(', ')}</td>
                  <td className="px-5 py-3"><span className={`${badge} ${processTone(o.orderStatus)}`}>{PROCESS[o.orderStatus]}</span></td>
                  <td className="px-5 py-3 text-[12px] text-[#5B6475]">{text(o.deliveryStatus)}</td>
                  <td className="px-5 py-3 text-[12px] text-[#5B6475]">
                    {work ? `${day(work.startDate)} to ${day(work.endDate)}` : 'Not set'}
                  </td>
                  <td className="px-5 py-3">
                    {work ? (
                      <span className="font-semibold text-[#2F5BEA]">WO-{work.id}</span>
                    ) : (
                      lookup?.data && can('manageWorkOrder') && o.orderStatus === 'PAYMENT_ACCEPTED' && (
                        <Button size="sm" className={ACTION_WIDTH} onClick={(e) => { e.stopPropagation(); onCreate(o.id); }}>
                          Create work order
                        </Button>
                      )
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {query.isPending && <p className={note}>Loading orders…</p>}
      {query.isError && <p role="alert" className={note}>{getApiErrorMessage(query.error)}</p>}
      {query.data && !rows.length && <p className={note}>No orders found.</p>}
    </>
  );
}
