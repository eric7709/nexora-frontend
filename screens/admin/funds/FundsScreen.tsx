'use client';
import { useQueries } from '@tanstack/react-query';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import type { BillOfMaterialsResponse } from '@/features/billOfMaterials/types';
import { bomApi } from '@/shared/api/productionApi';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, reached } from '../orders/format';
import FundsFilter from './FundsFilter';
import { useMaterialRequests } from '@/features/money';
import FundsTable, { type FundRow } from './FundsTable';
import { useFundFilters } from './useFundFilters';

const within = (n: number | undefined, min: string, max: string) =>
  (!min && !max) || (n !== undefined && (!min || n >= Number(min)) && (!max || n <= Number(max)));
const withinDate = (date: string | undefined, from: string, to: string) =>
  (!from && !to) || (date !== undefined && (!from || date >= from) && (!to || date <= to));

export default function FundsScreen() {
  const { f, set } = useFundFilters();
  const requests = useMaterialRequests().data ?? [];
  const all = useSearchProductionOrders({ limit: 200, sortBy: 'id', sortDirection: 'desc' });
  // Waiting for funds, rejected, or already paid out with a receipt.
  const orders = (all.data?.content ?? []).filter((o) =>
    o.orderStatus === 'BOM_SENT_TO_ACCOUNTANT' || (o.orderStatus === 'BOM_PREPARED' && o.fundRejectionReason) || requests.some((r) => r.orderId === o.id) || (reached(o.orderStatus, 'PAYMENT_DISBURSED') && o.fundReceiptUrl));
  const boms = useQueries({
    queries: orders.map((o) => ({
      queryKey: ['billOfMaterials', 'getByOrder', o.id],
      queryFn: (): Promise<BillOfMaterialsResponse> => bomApi.getByOrder(o.id),
    })),
  });

  const term = f.search.toLowerCase();
  const rows: FundRow[] = orders
    .map((order, i) => ({
      order,
      product: [...new Set(order.items.map((item) => item.productName))].join(', '),
      quantity: order.items.reduce((sum, item) => sum + item.quantity, 0),
      amount: boms[i]?.data && boms[i].data.items.reduce((sum, l) => sum + l.quantity * (l.estimatedUnitCost ?? 0), 0)
        + requests.filter((x) => x.orderId === order.id && x.status !== 'REJECTED').reduce((sum, x) => sum + x.total, 0),
      pendingExtras: requests.filter((x) => x.orderId === order.id && x.status === 'PENDING').length,
      bomDate: boms[i]?.data?.createdAt.slice(0, 10),
    }))
    .filter((r) =>
      `${r.product} ${r.order.items.map((item) => item.productName).join(' ')} ${r.order.customerName}`.toLowerCase().includes(term) &&
      within(r.amount, f.minAmount, f.maxAmount) &&
      within(r.quantity, f.minQty, f.maxQty) &&
      within(r.order.total, f.minTotal, f.maxTotal) &&
      withinDate(r.bomDate, f.fromDate, f.toDate))
    // Orders with an unanswered extra request come first.
    .sort((a, b) => b.pendingExtras - a.pendingExtras);
  const error = all.error;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} p-5`}>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Fund releases</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">Send money for materials and keep the receipts.</p>
      </header>
      <div className={CARD}>
        <FundsFilter f={f} set={set} />
        <FundsTable rows={rows} />
        {!rows.length && (
          <p className="p-8 text-center text-[13px] text-[#8A94A6]">
            {error ? getApiErrorMessage(error) : all.isPending ? 'Loading…' : 'No fund requests found.'}
          </p>
        )}
      </div>
    </main>
  );
}
