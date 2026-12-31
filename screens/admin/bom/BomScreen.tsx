'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import { useSearchBatches } from '@/features/batch/hooks/useSearchBatches';
import { useCan } from '@/features/auth/hooks/useCan';
import Button from '@/shared/ui/Button';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import SearchInput from '@/shared/ui/SearchInput';
import FilterDropdown from '../products/FilterDropdown';
import { CARD, PROCESS, reached, ACTION_WIDTH } from '../orders/format';
import { useBomFilters } from './useBomFilters';
import CustomerLink from '@/shared/ui/CustomerLink';

const SORTS = [
  { value: 'id', label: 'Date created' },
  { value: 'customer', label: 'Customer name' },
  { value: 'product', label: 'Product name' },
  { value: 'quantity', label: 'Quantity' },
];
const DIRECTIONS = [{ value: 'desc', label: 'Descending' }, { value: 'asc', label: 'Ascending' }];
const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

export default function BomScreen() {
  const orders = useSearchProductionOrders({ limit: 200, sortBy: 'id', sortDirection: 'desc' });
  const router = useRouter();
  const can = useCan();
  const { f, set } = useBomFilters();
  const batches = useSearchBatches({ limit: 200, sortBy: 'id', sortDirection: 'desc' });
  const term = f.search.trim().toLowerCase();
  const rows = (batches.data?.content ?? [])
    .map((batch) => {
      const order = orders.data?.content.find((o) => o.id === batch.productionOrderId);
      return { batch, order, item: order?.items.find((i) => i.id === batch.productionOrderItemId) };
    })
    .filter(({ batch, order }) =>
      (!term || batch.productName.toLowerCase().includes(term) || batch.customerName.toLowerCase().includes(term)) &&
      (!f.status || order?.orderStatus === f.status) &&
      (!f.min || batch.quantity >= Number(f.min)))
    .sort((x, y) => {
      const a = x.batch, b = y.batch;
      const by = f.sort === 'customer' ? a.customerName.localeCompare(b.customerName)
        : f.sort === 'product' ? a.productName.localeCompare(b.productName)
          : f.sort === 'quantity' ? a.quantity - b.quantity
            : a.id - b.id;
      return f.direction === 'asc' ? by : -by;
    });
  const statuses = [{ value: '', label: 'All' }, ...Object.entries(PROCESS).map(([value, label]) => ({ value, label }))];
  const error = orders.error ?? batches.error;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} p-5`}>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Bill of materials</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">Every batch and where its materials stand.</p>
      </header>
      <section className={CARD}>
        <div aria-label="Filter batches" role="search" className="grid items-end gap-2 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
          <div className="min-w-0">
            <span className={LABEL}>Search</span>
            <SearchInput label="Search batches" placeholder="Product or customer name" className="w-full"
              value={f.search} onChange={(search) => set({ search })} />
          </div>
          <div className="min-w-0">
            <span className={LABEL}>Status</span>
            <FilterDropdown label="Status" value={f.status} options={statuses} onChange={(status) => set({ status })} />
          </div>
          <label className="block min-w-0">
            <span className={LABEL}>Min quantity</span>
            <input type="number" min="0" value={f.min} onChange={(e) => set({ min: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#EDF0F5] bg-white px-3 text-[12px] text-[#14213D]" />
          </label>
          <div className="min-w-0">
            <span className={LABEL}>Sort by</span>
            <FilterDropdown label="Sort by" value={f.sort} options={SORTS}
              onChange={(sort) => set({ sort: sort as typeof f.sort })} />
          </div>
          <div className="min-w-0">
            <span className={LABEL}>Direction</span>
            <FilterDropdown alignRight label="Sort direction" value={f.direction} options={DIRECTIONS}
              onChange={(direction) => set({ direction: direction as typeof f.direction })} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-[#EDF0F5] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Batch', 'Order', 'Customer', 'Product', 'Quantity', 'Action'].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {rows.map(({ batch, order, item }) => {
                const open = () => router.push(`/bom/${batch.productionOrderId}`);
                return (
                  <tr key={batch.id} role="link" tabIndex={0} aria-label={`Open materials for batch ${batch.batchNumber}`}
                    onClick={open}
                    onKeyDown={(event) => {
                      // Enter on the product link must follow that link, not the row.
                      if (event.target === event.currentTarget && event.key === 'Enter') open();
                    }}
                    className="cursor-pointer hover:bg-[#F8F9FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#315EE8]">
                    <td className="px-5 py-3">{batch.batchNumber}</td>
                    <td className="px-5 py-3">#{batch.productionOrderId}</td>
                    <td className="px-5 py-3"><CustomerLink id={batch.customerId}>{batch.customerName}</CustomerLink></td>
                    <td className="px-5 py-3">
                      {item ? (
                        <Link href={`/products/${item.productId}`} onClick={(e) => e.stopPropagation()}
                          className="font-semibold text-[#14213D] hover:underline">{batch.productName}</Link>
                      ) : batch.productName}
                    </td>
                    <td className="px-5 py-3">{batch.quantity.toLocaleString()}</td>
                    <td className="px-5 py-3">
                      {/* Materials can be added until production is completed. */}
                      {can('manageBom') && order && reached(order.orderStatus, 'BATCHES_CREATED') && !reached(order.orderStatus, 'PRODUCTION_COMPLETED') ? (
                        // An order stays at BATCHES_CREATED until its first materials list is saved.
                        <Button size="sm" variant={order.orderStatus === 'BATCHES_CREATED' ? 'primary' : 'secondary'} className={ACTION_WIDTH}
                          onClick={(event) => { event.stopPropagation(); router.push(`/bom/${batch.productionOrderId}?add=1`); }}>
                          {order.orderStatus === 'BATCHES_CREATED' ? 'Create materials' : 'Add materials'}
                        </Button>
                      ) : <span className="text-[#8A94A6]">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="p-8 text-center text-[13px] text-[#8A94A6]">
            {error ? getApiErrorMessage(error) : orders.isPending || batches.isPending ? 'Loading…' : f.search || f.status || f.min ? 'No batches match these filters.' : 'No batches yet.'}
          </p>
        )}
      </section>
    </main>
  );
}
