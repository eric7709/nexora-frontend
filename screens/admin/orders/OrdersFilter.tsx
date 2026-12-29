'use client';
import { useState } from 'react';
import { Filter } from 'lucide-react';
import SearchInput from '@/shared/ui/SearchInput';
import OrderFieldFilters from './OrderFieldFilters';
import FilterDropdown from '../products/FilterDropdown';
import { text } from './format';
import type { OrderFilters } from './useOrderFilters';

const toOptions = (values: string[]) => [{ value: '', label: 'All' }, ...values.map((v) => ({ value: v, label: text(v) }))];
const SORTS = [
  { value: 'id:desc', label: 'Newest' },
  { value: 'id:asc', label: 'Oldest' },
  { value: 'total:desc', label: 'Highest total' },
  { value: 'total:asc', label: 'Lowest total' },
  { value: 'amountPaid:desc', label: 'Most paid' },
  { value: 'amountPaid:asc', label: 'Least paid' },
];
const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';
export default function OrdersFilter({ f, set }: OrderFilters) {
  const active = [f.minRequired, f.maxRequired, f.minQuantity, f.maxQuantity, f.minTotal, f.maxTotal, f.fromDate, f.toDate].filter(Boolean).length;
  // Open on load when a shared link already uses one of the extra filters.
  const [more, setMore] = useState(active > 0);
  return (
        <section aria-label="Filter orders" className="space-y-2 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4">
          <div className="grid items-end gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))_auto]">
          <div className="min-w-0">
            <span className={LABEL}>Search</span>
            <SearchInput label="Search orders" placeholder="Product or customer" className="w-full"
              value={f.search} onChange={(search) => set({ search, page: 1 })} />
          </div>
            <div className="min-w-0">
              <span className={LABEL}>Payment</span>
              <FilterDropdown label="Payment" value={f.payment}
                options={toOptions(['PENDING', 'PART_PAYMENT', 'PAID'])}
                onChange={(payment) => set({ payment, page: 1 })} />
            </div>
            <div className="min-w-0">
              <span className={LABEL}>Delivery</span>
              <FilterDropdown label="Delivery" value={f.delivery}
                options={toOptions(['NOT_DELIVERED', 'PARTIALLY_DELIVERED', 'DELIVERED'])}
                onChange={(delivery) => set({ delivery, page: 1 })} />
            </div>
            <div className="min-w-0">
              <span className={LABEL}>Customer source</span>
              <FilterDropdown label="Customer source" value={f.md}
                options={[{ value: '', label: 'All' }, { value: 'yes', label: 'From MD' }, { value: 'no', label: 'Not from MD' }]}
                onChange={(md) => set({ md: md as typeof f.md, page: 1 })} />
            </div>
            <div className="min-w-0">
              <span className={LABEL}>Sort</span>
              <FilterDropdown alignRight label="Sort" value={`${f.sort}:${f.order}`}
                options={SORTS}
                onChange={(v) => {
                  const [sort, order] = v.split(':') as [typeof f.sort, typeof f.order];
                  set({ sort, order, page: 1 });
                }} />
            </div>
            <button type="button" aria-expanded={more} onClick={() => setMore(!more)}
              aria-label={`${more ? 'Hide' : 'Show'} more filters${active > 0 ? ` (${active} active)` : ''}`}
              title={more ? 'Fewer filters' : 'More filters'}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2F5BEA]/20 ${
                more ? 'border-[#2F5BEA] bg-[#2F5BEA] text-white' : 'border-[#E3E7F0] bg-white text-[#2F5BEA] hover:border-[#B9C3DA]'
              }`}>
              <Filter size={15} aria-hidden="true" />
              {active > 0 && (
                <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#14213D] px-1 text-[9px] font-bold text-white">{active}</span>
              )}
            </button>
          </div>
          {more && (
            <div className="grid items-end gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <OrderFieldFilters f={f} set={set} />
            </div>
          )}
        </section>
  );
}
