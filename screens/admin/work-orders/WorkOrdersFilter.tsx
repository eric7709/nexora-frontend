'use client';
import SearchInput from '@/shared/ui/SearchInput';
import FilterDropdown from '../products/FilterDropdown';
import { PROCESS, text } from '../orders/format';
import type { WorkOrderFilters } from './useWorkOrderFilters';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';
const options = (all: string, values: string[]) => [
  { value: '', label: all },
  ...values.map((v) => ({ value: v, label: text(v) })),
];
export default function WorkOrdersFilter({ f, set }: WorkOrderFilters) {
  return (
    <section aria-label="Filter work orders" className="flex flex-wrap items-end gap-2 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 sm:flex-nowrap">
      <div className="w-full min-w-0 sm:w-auto sm:flex-[1.6]">
        <span className={LABEL}>Search</span>
        <SearchInput label="Search orders" placeholder="Product or customer" className="w-full"
          value={f.search} onChange={(search) => set({ search, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Delivery</span>
        <FilterDropdown label="Delivery" value={f.delivery}
          options={options('All', ['NOT_DELIVERED', 'PARTIALLY_DELIVERED', 'DELIVERED'])}
          onChange={(delivery) => set({ delivery, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Status</span>
        <FilterDropdown label="Status" value={f.status}
          options={options('All', Object.keys(PROCESS))}
          onChange={(status) => set({ status, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Sort</span>
        <FilterDropdown alignRight label="Sort" value={f.order}
          options={[{ value: 'desc', label: 'Newest' }, { value: 'asc', label: 'Oldest' }]}
          onChange={(v) => set({ order: v as typeof f.order, page: 1 })} />
      </div>
    </section>
  );
}
