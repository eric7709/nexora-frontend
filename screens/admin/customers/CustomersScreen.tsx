'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/shared/ui/Button';
import CsvUpload from '../shared/CsvUpload';
import { customerImport } from '../shared/importers';
import SearchInput from '@/shared/ui/SearchInput';
import { useSearchCustomers } from '@/features/customer/hooks/useSearchCustomers';
import FilterDropdown from '../products/FilterDropdown';
import ProductsPagination from '../products/ProductsPagination';
import AddCustomerModal from './AddCustomerModal';
import CustomersTable from './CustomersTable';
import { useCustomerFilters } from './useCustomerFilters';

const CARD = 'rounded-xl border border-[#EDF0F5] bg-white shadow-[0_1px_2px_rgb(20_34_62/.025),0_8px_26px_rgb(20_34_62/.045)]';
const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

export default function CustomersScreen() {
  const can = useCan();
  const [adding, setAdding] = useState(false);
  const { filters, update, clear, setPage } = useCustomerFilters();
  const query = useSearchCustomers({
    ...filters,
    search: filters.search || undefined,
  });
  const total = query.data?.totalElements;
  const dirty = filters.search || filters.sortBy !== 'id' || filters.sortDirection !== 'desc';

  const emptyPage = query.data && !query.data.content.length && filters.page > 1;
  useEffect(() => {
    if (emptyPage) setPage(filters.page - 1);
  });

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Customers</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">
            The people your companies belong to{total !== undefined && ` (${total} total)`}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {can('manageCustomers') && <CsvUpload {...customerImport} />}
          {can('manageCustomers') && (<Button size="sm" className="!rounded-lg" leftIcon={<Plus size={14} />} onClick={() => setAdding(true)}>
          Add customer
        </Button>)}
        </div>
      </header>

      <div className={CARD}>
        <section aria-label="Filter customers" className="flex flex-col gap-3 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-md">
            <div className="w-full">
              <span className={LABEL}>Search</span>
              <SearchInput label="Search" placeholder="Name, email or phone" className="w-full"
                value={filters.search} onChange={(search) => update({ search })} />
            </div>
          </div>
          <div className="grid grid-cols-2 items-end gap-2 sm:flex">
            <div className="min-w-[140px]">
              <span className={LABEL}>Sort</span>
              <FilterDropdown label="Sort" value={filters.sortBy}
                options={[{ value: 'id', label: 'Date added' }, { value: 'fullName', label: 'Name' }]}
                onChange={(v) => update({ sortBy: v as 'id' | 'fullName' })} />
            </div>
            <div className="min-w-[140px]">
              <span className={LABEL}>Order</span>
              <FilterDropdown alignRight label="Order" value={filters.sortDirection}
                options={[{ value: 'desc', label: 'Descending' }, { value: 'asc', label: 'Ascending' }]}
                onChange={(v) => update({ sortDirection: v as 'asc' | 'desc' })} />
            </div>
            {dirty && (
              <button type="button" onClick={clear} className="h-9 text-[12px] font-semibold text-[#2F5BEA] hover:underline">
                Clear
              </button>
            )}
          </div>
        </section>

        <CustomersTable query={query} onClear={clear} />
        {query.data && query.data.totalElements > 0 && (
          <ProductsPagination noun="customers" data={query.data} onPageChange={setPage}
            onLimitChange={(limit) => update({ limit })} />
        )}
      </div>

      {adding && <AddCustomerModal onClose={() => setAdding(false)} />}
    </main>
  );
}
