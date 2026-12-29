'use client';
import SearchInput from '@/shared/ui/SearchInput';
import { useSearchCompanies } from '@/features/company/hooks/useSearchCompanies';
import { useSearchCategories } from '@/features/category/hooks/useSearchCategories';
import FilterDropdown from './FilterDropdown';
import type { ProductFilters } from './useProductFilters';

export default function ProductsFilter({ filters, update, clear }: ProductFilters) {
  const companies = useSearchCompanies({ limit: 200 });
  const categories = useSearchCategories({ limit: 200 });
  const all = { value: '', label: 'All' };
  const toOptions = (rows: { id: number; name: string }[] = []) => [
    all,
    ...rows.map((r) => ({ value: String(r.id), label: r.name })),
  ];
  const dirty = filters.search || filters.productName || filters.companyId || filters.categoryId ||
    filters.sortBy !== 'id' || filters.sortDirection !== 'desc';

  return (
    <section aria-label="Filter products" className="flex flex-col gap-3 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="flex w-full flex-col gap-2 sm:flex-row xl:max-w-md">
        <div className="w-full">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Search</span>
          <SearchInput label="Search" placeholder="Search everything" className="w-full"
            value={filters.search} onChange={(search) => update({ search })} />
        </div>
        <div className="w-full">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Product name</span>
          <SearchInput label="Product name" placeholder="Product name" className="w-full"
            value={filters.productName} onChange={(productName) => update({ productName })} />
        </div>
      </div>
      <div className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
        <div className="min-w-[140px]">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Company</span>
          <FilterDropdown label="Company" value={String(filters.companyId ?? '')}
            options={toOptions(companies.data?.content)}
            onChange={(v) => update({ companyId: v ? Number(v) : null })} />
        </div>
        <div className="min-w-[140px]">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Category</span>
          <FilterDropdown label="Category" value={String(filters.categoryId ?? '')}
            options={toOptions(categories.data?.content)}
            onChange={(v) => update({ categoryId: v ? Number(v) : null })} />
        </div>
        <div className="min-w-[140px]">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Sort</span>
          <FilterDropdown label="Sort" value={filters.sortBy}
            options={[{ value: 'id', label: 'Date added' }, { value: 'productName', label: 'Product name' }]}
            onChange={(v) => update({ sortBy: v as 'id' | 'productName' })} />
        </div>
        <div className="min-w-[140px]">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Order</span>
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
  );
}
