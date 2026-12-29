import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import { useSearchWorkOrders } from '@/features/workOrder/hooks/useSearchWorkOrders';

export function usePendingOrders(search: string) {
  const orders = useSearchProductionOrders({ limit: 200, sortBy: 'id', sortDirection: 'desc' });
  const workOrders = useSearchWorkOrders({ limit: 200 });

  // Wait for both lists, so an order is never wrongly shown as having no batches.
  if (!orders.data || !workOrders.data) return [];

  const byOrder = new Map(workOrders.data.content.map((w) => [w.productionOrderId, w]));
  const term = search.trim().replace(/^#/, '').toLowerCase();

  return orders.data.content
    .filter((o) => o.orderStatus === 'WORK_ORDER_ISSUED')
    .filter((o) => !term || String(o.id) === term || o.customerName.toLowerCase().includes(term)
      || o.items.some((i) => i.productName.toLowerCase().includes(term)))
    .map((order) => ({ order, workOrderId: byOrder.get(order.id)?.id }));
}

export type PendingOrder = ReturnType<typeof usePendingOrders>[number];
