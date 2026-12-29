'use client';
import { useEffect } from 'react';
import { useSearchProducts } from '@/features/product/hooks/useSearchProducts';
import ProductsHeader from './ProductsHeader';
import ProductsFilter from './ProductsFilter';
import ProductsTable from './ProductsTable';
import ProductsPagination from './ProductsPagination';
import { useProductFilters } from './useProductFilters';

export default function ProductsScreen() {
  const controls = useProductFilters();
  const { filters } = controls;
  const query = useSearchProducts({
    ...filters,
    search: filters.search || undefined,
    productName: filters.productName || undefined,
    companyId: filters.companyId ?? undefined,
    categoryId: filters.categoryId ?? undefined,
  });

  // Deleting the last row on a page steps back one page.
  const emptyPage = query.data && !query.data.content.length && filters.page > 1;
  useEffect(() => {
    if (emptyPage) controls.setPage(filters.page - 1);
  });

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <ProductsHeader total={query.data?.totalElements} />
        <div className="rounded-xl border border-[#EDF0F5] bg-white shadow-[0_1px_2px_rgb(20_34_62/.025),0_8px_26px_rgb(20_34_62/.045)]">
          <ProductsFilter {...controls} />
          <ProductsTable query={query} onClear={controls.clear} />
          {query.data && query.data.totalElements > 0 && (
            <ProductsPagination
              data={query.data}
              onPageChange={controls.setPage}
              onLimitChange={(limit) => controls.update({ limit })}
            />
          )}
        </div>
    </main>
  );
}
