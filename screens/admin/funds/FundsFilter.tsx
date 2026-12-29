'use client';
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import SearchInput from '@/shared/ui/SearchInput';
import type { FundFilters } from './useFundFilters';

const RANGES = [
  ['minAmount', 'maxAmount', 'amount required (₦)'],
  ['minQty', 'maxQty', 'quantity'],
  ['minTotal', 'maxTotal', 'order total (₦)'],
] as const;

export default function FundsFilter({ f, set }: FundFilters) {
  const active = Boolean(f.fromDate || f.toDate) || RANGES.some(([min, max]) => f[min] || f[max]);
  const [open, setOpen] = useState(false);

  return (
    <section aria-label="Filter fund requests" className="space-y-3 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4">
      <div className="flex gap-2">
        <SearchInput label="Search fund requests" placeholder="Product or customer" className="min-w-0 flex-1"
          value={f.search} onChange={(search) => set({ search })} />
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle filters"
          className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
            open ? 'border-[#2F5BEA] bg-[#EEF2FF] text-[#2F5BEA]' : 'border-[#E6E9F0] bg-white text-[#5B6475]'
          }`}>
          <SlidersHorizontal size={16} />
          {active && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#2F5BEA]" />}
        </button>
      </div>
      {open && (
        <div className="space-y-2">
         
          {RANGES.map(([min, max, name]) => (
            <div key={min} className="grid grid-cols-2 gap-2">
              {[[min, `Min ${name}`], [max, `Max ${name}`]].map(([key, label]) => (
                <label key={key} className="text-[11px] font-semibold text-[#5B6475]">
                  {label}
                  <input type="number" min="0" value={f[key as typeof min]} onChange={(e) => set({ [key]: e.target.value })}
                    className="mt-1 h-9 w-full rounded-lg border border-[#E6E9F0] bg-white px-3 text-[13px] text-[#14213D]" />
                </label>
              ))}
            </div>
          ))}
          <button type="button" className="text-xs font-semibold text-[#2F5BEA] hover:underline"
            onClick={() => set({
              fromDate: null, toDate: null,
              minAmount: null, maxAmount: null,
              minQty: null, maxQty: null,
              minTotal: null, maxTotal: null,
            })}>
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
