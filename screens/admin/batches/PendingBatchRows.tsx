'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import Link from 'next/link';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import { useCreateWorkOrderBatches } from '@/features/workOrder/hooks/useCreateWorkOrderBatches';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import type { PendingOrder } from './usePendingOrders';
import CustomerLink from '@/shared/ui/CustomerLink';

/** Orders that still need batches, shown as rows of the batches table. */
export default function PendingBatchRows({ rows }: { rows: PendingOrder[] }) {
  const can = useCan();
  const create = useCreateWorkOrderBatches();

  return rows.map(({ order, workOrderId }) => (
    <tr key={`order-${order.id}`} className="bg-[#FFFCF5]">
      <td className="px-5 py-3 text-[#8A94A6]">Not created</td>
      <td className="px-5 py-3">
        <Link href={`/orders/${order.id}`} className="hover:underline">#{order.id}</Link>
      </td>
      <td className="px-5 py-3"><CustomerLink id={order.customerId}>{order.customerName}</CustomerLink></td>
      <td className="px-5 py-3">{[...new Set(order.items.map((i) => i.productName))].join(', ')}</td>
      <td className="px-5 py-3 text-[#8A94A6]">—</td>
      <td className="px-5 py-3">
        {workOrderId ? (
          can('createBatch') && (<Button size="sm" disabled={create.isPending} loadingText="Creating…"
            isLoading={create.isPending && create.variables === workOrderId}
            onClick={() => create.mutate(workOrderId, {
              onSuccess: () => toast.success('Batches created'),
              onError: (error) => toast.error(getApiErrorMessage(error)),
            })}>
            Create batch
          </Button>)
        ) : (
          <Link href={`/orders/${order.id}`} className="text-xs font-semibold text-[#2F5BEA] hover:underline">
            Issue work order first
          </Link>
        )}
      </td>
    </tr>
  ));
}
