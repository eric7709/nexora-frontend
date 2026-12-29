'use client';
import { useSearchBatches } from '@/features/batch/hooks/useSearchBatches';
import type { BatchStatus } from '@/features/enums/types';
import { CARD } from '../orders/format';
import ProductsPagination from '../products/ProductsPagination';
import BatchesHeader from './BatchesHeader';
import BatchesFilter from './BatchesFilter';
import BatchesTable from './BatchesTable';
import { usePendingOrders } from './usePendingOrders';
import { useBatchFilters } from './useBatchFilters';

export default function BatchesScreen() {
  const { f, set } = useBatchFilters();
  const query = useSearchBatches({
    search: f.search || undefined,
    status: (f.status || undefined) as BatchStatus | undefined,
    sortBy: f.sort,
    sortDirection: f.order,
    page: f.page,
    limit: f.limit,
  });

  const pending = usePendingOrders(f.search);
  // They have no batch status, and sit at the top of the first page only.
  const showPending = !f.status && f.page === 1;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <BatchesHeader total={query.data?.totalElements} />
      <div className={CARD}>
        <BatchesFilter f={f} set={set} />
        <BatchesTable query={query} pending={showPending
          // Hide an order as soon as its new batch is in the list, so it never shows twice.
          ? pending.filter((p) => !query.data?.content.some((b) => b.productionOrderId === p.order.id)) : []} />
        {query.data && query.data.totalElements > 0 && (
          <ProductsPagination noun="batches" data={query.data} onPageChange={(page) => set({ page })}
            onLimitChange={(limit) => set({ limit, page: 1 })} />
        )}
      </div>
    </main>
  );
}
