'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import type { PageResponse } from '@/features/common/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money, reached } from '../orders/format';
import ProductsPagination from '../products/ProductsPagination';
import ProductionsFilter from './ProductionsFilter';
import { useProductionFilters } from './useProductionFilters';
import ProductionRowActions from './ProductionRowActions';
import CustomerLink from '@/shared/ui/CustomerLink';

const phase = (order: ProductionOrderResponseDTO) =>
  reached(order.orderStatus, 'PRODUCTION_COMPLETED') ? 'COMPLETED'
    : order.orderStatus === 'PRODUCTION_STARTED' ? 'IN_PRODUCTION' : 'NOT_STARTED';

const badge: Record<string, string> = {
  NOT_STARTED: 'bg-[#F1F3F9] text-[#5B6475]',
  IN_PRODUCTION: 'bg-[#FFFAEB] text-[#B54708]',
  COMPLETED: 'bg-[#ECFDF3] text-[#067647]',
};
const label: Record<string, string> = {
  NOT_STARTED: 'Not started',
  IN_PRODUCTION: 'In production',
  COMPLETED: 'Completed',
};

export default function ProductionsScreen() {
  const router = useRouter();
  const { f, set } = useProductionFilters();
  const query = useSearchProductionOrders({
    search: f.search || undefined,
    sortBy: 'id',
    sortDirection: f.order,
    limit: 200,
  });
  const rows = (query.data?.content ?? [])
    .filter((order) => reached(order.orderStatus, 'MATERIALS_PURCHASED'))
    .filter((order) => !f.status || phase(order) === f.status);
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

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} p-5`}>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Productions</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">Track production progress for each complete customer order.</p>
      </header>
      <section className={`${CARD} overflow-hidden`}>
        <ProductionsFilter f={f} set={set} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-[13px]">
            <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Order', 'Customer', 'Product', 'Order amount', 'Status', 'Action'].map((heading) => (
                  <th key={heading} className="px-5 py-3 font-bold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {pageData.content.map((order) => {
                const state = phase(order);
                return (
                  <tr key={order.id} onClick={() => router.push(`/productions/${order.id}`)} className="cursor-pointer hover:bg-[#F8F9FF]">
                    <td className="px-5 py-3 font-semibold text-[#14213D]">
                      <Link href={`/productions/${order.id}`} onClick={(event) => event.stopPropagation()} className="hover:underline">#{order.id}</Link>
                    </td>
                    <td className="px-5 py-3"><CustomerLink id={order.customerId}>{order.customerName}</CustomerLink></td>
                    <td className="px-5 py-3">
                      {[...new Set(order.items.map((item) => item.productName))].join(', ')}
                    </td>
                    <td className="px-5 py-3 font-semibold text-[#14213D]">{money(order.total)}</td>
                    <td className="px-5 py-3">
                      <span className={`whitespace-nowrap rounded px-2 py-1 text-[10px] font-bold ${badge[state]}`}>{label[state]}</span>
                    </td>
                    <td className="px-5 py-3"><ProductionRowActions order={order} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {query.isPending && <p className="p-8 text-center text-[13px] text-[#8A94A6]">Loading productions…</p>}
        {query.isError && <p role="alert" className="p-8 text-center text-[13px] text-[#B42318]">{getApiErrorMessage(query.error)}</p>}
        {query.data && !rows.length && <p className="p-8 text-center text-[13px] text-[#8A94A6]">No productions match these filters.</p>}
        {rows.length > 0 && (
          <ProductsPagination noun="productions" data={pageData} onPageChange={(page) => set({ page })}
            onLimitChange={(limit) => set({ limit, page: 1 })} />
        )}
      </section>
    </main>
  );
}
