'use client';
import SearchInput from '@/shared/ui/SearchInput';
import FilterDropdown from '../products/FilterDropdown';
import { text } from '../orders/format';
import type { BatchFilters } from './useBatchFilters';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';
const STATUSES = [
  { value: '', label: 'All' },
  ...['CREATED', 'IN_PRODUCTION', 'COMPLETED', 'CANCELLED'].map((v) => ({ value: v, label: text(v) })),
];
const SORTS = [
  { value: 'id:desc', label: 'Newest' },
  { value: 'id:asc', label: 'Oldest' },
  { value: 'productionEndDate:asc', label: 'Due soonest' },
];

export default function BatchesFilter({ f, set }: BatchFilters) {
  return (
    <section aria-label="Filter batches" className="flex flex-wrap items-end gap-2 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 sm:flex-nowrap">
      <div className="w-full min-w-0 sm:w-auto sm:flex-[2]">
        <span className={LABEL}>Search</span>
        <SearchInput label="Search batches" placeholder="Batch number or product" className="w-full"
          value={f.search} onChange={(search) => set({ search, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Status</span>
        <FilterDropdown label="Status" value={f.status} options={STATUSES}
          onChange={(status) => set({ status, page: 1 })} />
      </div>
      <div className="min-w-0 flex-1">
        <span className={LABEL}>Sort</span>
        <FilterDropdown alignRight label="Sort" value={`${f.sort}:${f.order}`} options={SORTS}
          onChange={(v) => {
            const [sort, order] = v.split(':') as [typeof f.sort, typeof f.order];
            set({ sort, order, page: 1 });
          }} />
      </div>
    </section>
  );
}
