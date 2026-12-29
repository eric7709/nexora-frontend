'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import { useCreateWorkOrderBatches } from '@/features/workOrder/hooks/useCreateWorkOrderBatches';
import type { WorkOrderResponse } from '@/features/workOrder/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';

export default function WorkOrderHeader({ workOrder }: { workOrder: WorkOrderResponse }) {
  const can = useCan();
  const create = useCreateWorkOrderBatches();
  const hasBatches = workOrder.batches.length > 0;
  const order = useProductionOrder(workOrder.productionOrderId);

  return (
    <header className={`${CARD} flex flex-wrap items-center justify-between gap-3 p-5`}>
      <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Work order WO-{workOrder.id}</h1>
      <div className="flex gap-2">
        {can('createBatch') && (<Button size="sm" disabled={order.data?.orderStatus !== 'WORK_ORDER_ISSUED'} isLoading={create.isPending} loadingText="Creating"
          onClick={() =>
            create.mutate(workOrder.id, {
              onSuccess: () => toast.success('Batches created'),
              onError: (error) => toast.error(getApiErrorMessage(error)),
            })
          }>
          {hasBatches ? 'Batches created' : 'Create batches'}
        </Button>)}
      </div>
    </header>
  );
}
