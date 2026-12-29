'use client';
import SearchInput from '@/shared/ui/SearchInput';
import FilterDropdown from '../products/FilterDropdown';
import type { ProductionFilters } from './useProductionFilters';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

export default function ProductionsFilter({ f, set }: ProductionFilters) {
  return (
    <section aria-label="Filter productions" className="flex flex-wrap items-end gap-2 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 sm:flex-nowrap">
      <div className="w-full min-w-0 sm:w-auto sm:flex-[2]">
        <span className={LABEL}>Search</span>
        <SearchInput label="Search productions" placeholder="Order, customer, or product" className="w-full"
          value={f.search} onChange={(search) => set({ search, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Status</span>
        <FilterDropdown label="Status" value={f.status}
          options={[
            { value: '', label: 'All' },
            { value: 'NOT_STARTED', label: 'Not started' },
            { value: 'IN_PRODUCTION', label: 'In production' },
            { value: 'COMPLETED', label: 'Completed' },
          ]}
          onChange={(status) => set({ status, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Sort</span>
        <FilterDropdown alignRight label="Sort" value={f.order}
          options={[{ value: 'desc', label: 'Newest' }, { value: 'asc', label: 'Oldest' }]}
          onChange={(order) => set({ order: order as typeof f.order, page: 1 })} />
      </div>
    </section>
  );
}
