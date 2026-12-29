'use client';
import type { UseQueryResult } from '@tanstack/react-query';
import type { PageResponse } from '@/features/common/types';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import type { ApiError } from '@/shared/utils/apiError';
import { useAllOrders } from './useAllOrders';
import { useAmountsNeeded } from './useAmountsNeeded';
import { filterOrders } from './filterOrders';
import type { OrderDeliveryStatus, PaymentStatus } from '@/features/enums/types';
import ProductsPagination from '../products/ProductsPagination';
import OrdersHeader from './OrdersHeader';
import OrdersFilter from './OrdersFilter';
import OrdersTable from './OrdersTable';
import { useOrderFilters } from './useOrderFilters';
import { CARD } from './format';

export default function OrdersScreen() {
  const { f, set } = useOrderFilters();
  const all = useAllOrders({
    search: f.search || undefined,
    paymentStatus: (f.payment || undefined) as PaymentStatus | undefined,
    deliveryStatus: (f.delivery || undefined) as OrderDeliveryStatus | undefined,
    sortBy: f.sort,
    sortDirection: f.order,
  });
  // Bills of materials are only fetched while the amount filter is in use.
  const { needed, loading } = useAmountsNeeded((all.data ?? []).map((o) => o.id), !!(f.minRequired || f.maxRequired));
  const matches = filterOrders(all.data ?? [], f, needed);

  const totalPages = Math.ceil(matches.length / f.limit);
  const page = Math.min(f.page, Math.max(totalPages, 1));
  const data = all.data && !loading ? {
    content: matches.slice((page - 1) * f.limit, page * f.limit),
    page, limit: f.limit, totalElements: matches.length, totalPages,
    first: page === 1, last: page >= totalPages,
  } : undefined;
  const query = { ...all, data, isPending: all.isPending || loading } as UseQueryResult<PageResponse<ProductionOrderResponseDTO>, ApiError>;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <OrdersHeader total={query.data?.totalElements} />

      <div className={CARD}>
        <OrdersFilter f={f} set={set} />

        <OrdersTable query={query} />
        {query.data && query.data.totalElements > 0 && (
          <ProductsPagination noun="orders" data={query.data} onPageChange={(page) => set({ page })}
            onLimitChange={(limit) => set({ limit, page: 1 })} />
        )}
      </div>
    </main>
  );
}
