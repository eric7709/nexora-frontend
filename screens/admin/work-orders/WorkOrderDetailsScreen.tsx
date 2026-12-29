'use client';
import { useWorkOrder } from '@/features/workOrder/hooks/useWorkOrder';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';
import OrderProducts from '../orders/OrderProducts';
import WorkOrderHeader from './WorkOrderHeader';
import WorkOrderSummary from './WorkOrderSummary';
import WorkOrderBatches from './WorkOrderBatches';

export default function WorkOrderDetailsScreen({ id }: { id: number }) {
  const { data: workOrder, error, isPending } = useWorkOrder(id);
  const { data: order } = useProductionOrder(workOrder?.productionOrderId);

  if (!workOrder) {
    return (
      <main className="p-3 lg:p-4">
        <p role={isPending ? 'status' : 'alert'} className={`${CARD} p-10 text-center text-[13px] text-[#5B6475]`}>
          {isPending ? 'Loading work order…' : getApiErrorMessage(error)}
        </p>
      </main>
    );
  }

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <WorkOrderHeader workOrder={workOrder} />
      <WorkOrderSummary workOrder={workOrder} products={order && [...new Set(order.items.map((i) => i.productName))].join(', ')} />
      {order && <OrderProducts items={order.items} />}
      <WorkOrderBatches batches={workOrder.batches} />
    </main>
  );
}
