'use client';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import { useCan } from '@/features/auth/hooks/useCan';
import { useMaterialRequests } from '@/features/money';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import type { PageResponse } from '@/features/common/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, reached, ACTION_WIDTH } from '../orders/format';
import ProductsPagination from '../products/ProductsPagination';
import MaterialsFilter from './MaterialsFilter';
import { useMaterialFilters } from './useMaterialFilters';
import CustomerLink from '@/shared/ui/CustomerLink';

export default function MaterialsScreen() {
  const { f, set } = useMaterialFilters();
  const can = useCan();
  const all = useSearchProductionOrders({ search: f.search || undefined, limit: 200, sortBy: 'id', sortDirection: f.order });
  // Orders with a paid extra request that has not been bought.
  const toBuy = new Set((useMaterialRequests().data ?? []).filter((r) => r.status === 'PAID' && !r.purchasedAt).map((r) => r.orderId));
  // The filter keeps its two values: funds released, or already purchased.
  const stage = (o: ProductionOrderResponseDTO) => (reached(o.orderStatus, 'MATERIALS_PURCHASED') && !toBuy.has(o.id) ? 'PURCHASED' : 'FUNDS_SENT');
  const rows = (all.data?.content ?? [])
    .filter((o) => reached(o.orderStatus, 'PAYMENT_DISBURSED'))
    .filter((o) => !f.status || stage(o) === f.status);
  const pageData = useMemo<PageResponse<ProductionOrderResponseDTO>>(() => {
    const totalPages = Math.max(1, Math.ceil(rows.length / f.limit));
    const page = Math.min(f.page, totalPages);
    return {
      content: rows.slice((page - 1) * f.limit, page * f.limit),
      page,
      limit: f.limit,
      totalElements: rows.length,
      totalPages,
      first: page === 1,
      last: page === totalPages,
    };
  }, [f.limit, f.page, rows]);
  useEffect(() => {
    if (f.page !== pageData.page) set({ page: pageData.page });
  }, [f.page, pageData.page, set]);
  const error = all.error ?? all.error;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} p-5`}>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Materials</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">Buy the materials for funded orders.</p>
      </header>
      <section className={`${CARD} overflow-hidden`}>
        <MaterialsFilter f={f} set={set} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-[13px]">
            <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Order', 'Customer', 'Product', 'Status'].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {pageData.content.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3 font-semibold text-[#14213D]">#{o.id}</td>
                  <td className="px-5 py-3"><CustomerLink id={o.customerId}>{o.customerName}</CustomerLink></td>
                  <td className="px-5 py-3">{[...new Set(o.items.map((i) => i.productName))].join(', ')}</td>
                  <td className="px-5 py-3">
                    {stage(o) === 'PURCHASED' ? (
                      <span className="rounded bg-[#ECFDF3] px-2.5 py-1 text-[11px] font-bold text-[#067647]">Purchased</span>
                    ) : !can('buyMaterials') ? (
                      <span className="text-[11px] font-bold text-[#5B6475]">Awaiting procurement</span>
                    ) : (
                      <Link href={`/materials/${o.id}`} className={`${ACTION_WIDTH} inline-block rounded-lg bg-[#2F5BEA] px-2 py-1.5 text-center text-[11px] font-semibold text-white`}>
                        {reached(o.orderStatus, 'MATERIALS_PURCHASED') ? 'Buy extra materials' : 'Mark purchased'}
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="p-8 text-center text-[13px] text-[#8A94A6]">
            {error ? getApiErrorMessage(error) : all.isPending || all.isPending ? 'Loading…' : 'No materials to buy yet.'}
          </p>
        )}
        {rows.length > 0 && (
          <ProductsPagination noun="orders" data={pageData} onPageChange={(page) => set({ page })}
            onLimitChange={(limit) => set({ limit, page: 1 })} />
        )}
      </section>
    </main>
  );
}
