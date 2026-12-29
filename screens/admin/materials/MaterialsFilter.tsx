'use client';
import SearchInput from '@/shared/ui/SearchInput';
import FilterDropdown from '../products/FilterDropdown';
import type { MaterialFilters } from './useMaterialFilters';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

export default function MaterialsFilter({ f, set }: MaterialFilters) {
  return (
    <section aria-label="Filter materials" className="flex flex-wrap items-end gap-2 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 sm:flex-nowrap">
      <div className="w-full min-w-0 sm:w-auto sm:flex-[2]">
        <span className={LABEL}>Search</span>
        <SearchInput label="Search materials orders" placeholder="Order, customer or product" className="w-full"
          value={f.search} onChange={(search) => set({ search, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Status</span>
        <FilterDropdown label="Status" value={f.status}
          options={[
            { value: '', label: 'All' },
            { value: 'FUNDS_SENT', label: 'Funds sent' },
            { value: 'PURCHASED', label: 'Purchased' },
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
