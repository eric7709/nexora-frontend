import { Fragment } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageResponse } from '@/features/common/types';

const ARROW = 'flex h-7 w-7 items-center justify-center rounded-md border border-[#E6E9F0] bg-white text-[#5B6475] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50';

interface Props {
  data: PageResponse<unknown>;
  noun?: string;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function ProductsPagination({ data, noun = 'products', onPageChange, onLimitChange }: Props) {
  const { page, limit, totalElements, totalPages, first, last } = data;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, totalElements);
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])].filter((n) => n >= 1 && n <= totalPages);

  return (
    <nav aria-label="Pagination" className="flex flex-col-reverse items-center justify-between gap-3 rounded-b-xl border-t border-[#E6E9F0] p-4 sm:flex-row">
      <div className="flex items-center gap-3 text-[12px] font-medium text-[#8A94A6]">
        <span>Showing {Math.min(from, totalElements)}-{to} of {totalElements} {noun}</span>
        <select value={limit} onChange={(e) => onLimitChange(Number(e.target.value))} aria-label="Rows per page"
          className="h-7 rounded-md border border-[#E6E9F0] bg-white px-1.5 text-[#5B6475]">
          {[10, 20, 50].map((n) => <option key={n} value={n}>{n} rows</option>)}
        </select>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" disabled={first} onClick={() => onPageChange(page - 1)} aria-label="Previous page" className={ARROW}>
          <ChevronLeft size={14} />
        </button>
        {pages.map((n, i) => (
          <Fragment key={n}>
            {i > 0 && n - pages[i - 1] > 1 && <span className="px-1 text-[12px] text-[#8A94A6]">…</span>}
            <button type="button" onClick={() => onPageChange(n)} aria-current={n === page ? 'page' : undefined}
              className={`h-7 min-w-7 rounded-md px-1.5 text-[12px] font-bold ${n === page ? 'bg-[#2F5BEA] text-white shadow-sm' : 'text-[#5B6475] hover:bg-slate-50'}`}>
              {n}
            </button>
          </Fragment>
        ))}
        <button type="button" disabled={last} onClick={() => onPageChange(page + 1)} aria-label="Next page" className={ARROW}>
          <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  );
}
