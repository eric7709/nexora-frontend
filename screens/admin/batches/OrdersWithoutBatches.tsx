'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import Link from 'next/link';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import { useSearchWorkOrders } from '@/features/workOrder/hooks/useSearchWorkOrders';
import { useCreateWorkOrderBatches } from '@/features/workOrder/hooks/useCreateWorkOrderBatches';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, ACTION_WIDTH } from '../orders/format';

export default function OrdersWithoutBatches() {
  const can = useCan();
  const orders = useSearchProductionOrders({ limit: 200, sortBy: 'id', sortDirection: 'desc' });
  const workOrders = useSearchWorkOrders({ limit: 200 });
  const create = useCreateWorkOrderBatches();

  // Wait for both lists, so an order is never wrongly shown as having no work order.
  if (!orders.data || !workOrders.data) return null;

  const byOrder = new Map(workOrders.data.content.map((w) => [w.productionOrderId, w]));
  const rows = orders.data.content.filter((o) => o.orderStatus === 'WORK_ORDER_ISSUED');
  if (!rows.length) return null;

  return (
    <section className={`${CARD} overflow-x-auto`}>
      <h2 className="px-5 py-4 text-[14px] font-bold text-[#14213D]">Orders without batches</h2>
      <table className="w-full min-w-[560px] text-left text-[13px]">
        <thead className="border-y border-[#E6E9F0] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#8A94A6]">
          <tr>
            {['Order', 'Product', 'Work order', 'Action'].map((h) => (
              <th key={h} className="px-5 py-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDF0F5]">
          {rows.map((o) => {
            const work = byOrder.get(o.id);
            // The work order's page, or the new work order form if none has been issued.
            const href = work ? `/work-orders/${work.id}` : `/work-orders?create=${o.id}`;
            return (
              <tr key={o.id}>
                <td className="px-5 py-3 font-semibold">
                  <Link href={href} className="text-[#14213D] hover:underline">#{o.id}</Link>
                </td>
                <td className="px-5 py-3">{[...new Set(o.items.map((i) => i.productName))].join(', ')}</td>
                <td className="px-5 py-3 text-[#5B6475]">
                  <Link href={href} className="font-semibold text-[#2F5BEA] hover:underline">
                    {work ? `WO-${work.id}` : 'Issue work order'}
                  </Link>
                </td>
                <td className="px-5 py-3">
                  {can('createBatch') && (<Button size="sm" className={ACTION_WIDTH} disabled={!work || create.isPending}
                    title={work ? undefined : 'Issue a work order first'}
                    isLoading={!!work && create.isPending && create.variables === work.id} loadingText="Creating"
                    onClick={() => work && create.mutate(work.id, {
                      onSuccess: () => toast.success('Batches created'),
                      onError: (error) => toast.error(getApiErrorMessage(error)),
                    })}>
                    Create batches
                  </Button>)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
