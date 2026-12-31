'use client';
import { parseAsString, useQueryState } from 'nuqs';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import type { OrderStatus, OrderDeliveryStatus } from '@/features/enums/types';
import { CARD } from '../orders/format';
import ProductsPagination from '../products/ProductsPagination';
import WorkOrdersHeader from './WorkOrdersHeader';
import WorkOrdersFilter from './WorkOrdersFilter';
import WorkOrdersTable from './WorkOrdersTable';
import CreateWorkOrderModal from './CreateWorkOrderModal';
import { useWorkOrderFilters } from './useWorkOrderFilters';

export default function WorkOrdersScreen() {
  // null: closed. An empty string opens the form with no order chosen.
  const [creating, setCreating] = useQueryState('create', parseAsString);
  const { f, set } = useWorkOrderFilters();
  const query = useSearchProductionOrders({
    search: f.search || undefined,
    deliveryStatus: (f.delivery || undefined) as OrderDeliveryStatus | undefined,
    orderStatus: (f.status || undefined) as OrderStatus | undefined,
    awaitingWorkOrderFirst: true,
    sortBy: 'id',
    sortDirection: f.order,
    page: f.page,
    limit: f.limit,
  });

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <WorkOrdersHeader total={query.data?.totalElements} onCreate={() => setCreating('')} />
      <div className={CARD}>
        <WorkOrdersFilter f={f} set={set} />
        <WorkOrdersTable query={query} onCreate={(id) => setCreating(String(id))} />
        {query.data && query.data.totalElements > 0 && (
          <ProductsPagination noun="orders" data={query.data} onPageChange={(page) => set({ page })}
            onLimitChange={(limit) => set({ limit, page: 1 })} />
        )}
      </div>
      {creating !== null && <CreateWorkOrderModal initialOrderId={creating} onClose={() => setCreating(null)} />}
    </main>
  );
}
