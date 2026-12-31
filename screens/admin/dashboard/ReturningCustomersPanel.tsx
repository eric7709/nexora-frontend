'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronDown,
  Minus,
  Repeat,
  Search,
  ShoppingBag,
} from 'lucide-react';
import Input from '@/shared/ui/Input';
import { useAllOrders } from '../orders/useAllOrders';
import { money } from '../orders/format';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import CustomerLink from '@/shared/ui/CustomerLink';

const PANEL =
  'rounded-2xl border border-[#EDF0F5] bg-white shadow-[0_12px_28px_-14px_rgba(38,54,80,0.22)]';

type Order = ProductionOrderResponseDTO;
const product = (o: Order) => o.items[0]?.productName ?? 'No product';
const quantity = (o: Order) => o.items[0]?.quantity ?? 0;
const bought = (o: Order) => `${product(o)} × ${quantity(o).toLocaleString('en-NG')}`;

function Change({ now, before }: { now: Order; before: Order }) {
  const diff = now.total - before.total;
  const percent = before.total > 0 ? Math.round((Math.abs(diff) / before.total) * 100) : 0;

  if (!diff) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
        <Minus size={12} aria-hidden />
        Same value
      </span>
    );
  }

  const up = diff > 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ring-1 ${
        up
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
          : 'bg-rose-50 text-rose-700 ring-rose-200'
      }`}
    >
      {up ? <ArrowUpRight size={12} aria-hidden /> : <ArrowDownRight size={12} aria-hidden />}
      {up ? 'Up' : 'Down'} {money(Math.abs(diff))} ({percent}%)
    </span>
  );
}

const ACCENTS = [
  {
    bar: 'from-[#2563EB] to-[#4F46E5]',
    border: 'border-[#BFDBFE]/80',
    shadow: 'shadow-[0_10px_22px_-12px_rgba(37,99,235,0.38)] hover:shadow-[0_16px_28px_-12px_rgba(37,99,235,0.48)]',
    latestBg: 'bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]/60 border-[#BFDBFE]/70',
    latestLabel: 'text-[#1D4ED8]',
  },
  {
    bar: 'from-[#7C3AED] to-[#A855F7]',
    border: 'border-[#DDD6FE]/80',
    shadow: 'shadow-[0_10px_22px_-12px_rgba(124,58,237,0.36)] hover:shadow-[0_16px_28px_-12px_rgba(124,58,237,0.46)]',
    latestBg: 'bg-gradient-to-br from-[#F5F3FF] to-[#EDE9FE]/60 border-[#DDD6FE]/70',
    latestLabel: 'text-[#6D28D9]',
  },
  {
    bar: 'from-[#059669] to-[#0D9488]',
    border: 'border-[#A7F3D0]/80',
    shadow: 'shadow-[0_10px_22px_-12px_rgba(5,150,105,0.36)] hover:shadow-[0_16px_28px_-12px_rgba(5,150,105,0.46)]',
    latestBg: 'bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/60 border-[#A7F3D0]/70',
    latestLabel: 'text-[#047857]',
  },
  {
    bar: 'from-[#EA580C] to-[#F59E0B]',
    border: 'border-[#FED7AA]/80',
    shadow: 'shadow-[0_10px_22px_-12px_rgba(234,88,12,0.36)] hover:shadow-[0_16px_28px_-12px_rgba(234,88,12,0.46)]',
    latestBg: 'bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5]/60 border-[#FED7AA]/70',
    latestLabel: 'text-[#C2410C]',
  },
];

/** Customers with two or more orders: the latest order against the one before it. All time. */
export default function ReturningCustomersPanel() {
  const { data, isError } = useAllOrders({ sortBy: 'id', sortDirection: 'asc' });
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<number>();

  if (isError) {
    return (
      <p
        role="alert"
        className={`${PANEL} border-rose-200 bg-rose-50/70 p-5 text-[13px] font-medium text-[#B42318] shadow-[0_14px_30px_-12px_rgba(180,35,24,0.28)]`}
      >
        Customers could not be loaded.
      </p>
    );
  }

  if (!data) {
    return <div className={`${PANEL} h-44 animate-pulse bg-gradient-to-r from-white via-[#F3F5FA] to-white`} />;
  }

  const byCustomer = new Map<number, Order[]>();
  data
    .filter((o) => o.orderStatus !== 'REJECTED')
    .sort((a, b) => a.id - b.id)
    .forEach((o) => byCustomer.set(o.customerId, [...(byCustomer.get(o.customerId) ?? []), o]));

  const sum = (orders: Order[]) => orders.reduce((total, o) => total + o.total, 0);
  const returning = [...byCustomer.values()]
    .filter((orders) => orders.length > 1)
    .sort((a, b) => sum(b) - sum(a));
  const allSales = sum([...byCustomer.values()].flat());
  const share = allSales > 0 ? Math.round((sum(returning.flat()) / allSales) * 100) : 0;
  const shown = returning.filter((orders) =>
    orders[0].customerName.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <section className={`${PANEL} relative overflow-hidden p-5`}>
      <span
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#7C3AED]/10 blur-2xl"
      />
      <div className="relative flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white shadow-[0_10px_20px_-8px_rgba(124,58,237,0.55)]">
            <Repeat size={18} aria-hidden />
          </span>
          <div>
            <h2 className="text-[16px] font-semibold text-[#263650]">Existing customers</h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#5B6475]">
              <span>
                <b className="text-[#263650]">{returning.length}</b> of {byCustomer.size} customers came back.
              </span>
              <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700 ring-1 ring-purple-200/80">
                {share}% of sales
              </span>
            </p>
          </div>
        </div>
        <div className="relative">
          <Search
            size={14}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A94A6]"
          />
          <Input
            aria-label="Search existing customers"
            placeholder="Search customer"
            className="!h-9 !pl-8 !text-xs shadow-[0_4px_10px_-6px_rgba(38,54,80,0.2)]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <ul className="relative mt-4 grid max-h-[32rem] items-start gap-3.5 overflow-y-auto pr-1 lg:grid-cols-2">
        {shown.map((orders, idx) => {
          const now = orders[orders.length - 1];
          const before = orders[orders.length - 2];
          const id = now.customerId;
          const isOpen = open === id;
          const accent = ACCENTS[idx % ACCENTS.length];
          const changedProduct = product(now) !== product(before);

          return (
            <li
              key={id}
              className={`relative overflow-hidden rounded-xl border ${accent.border} bg-white ${accent.shadow} text-[12px] transition duration-200 hover:-translate-y-0.5`}
            >
              <span aria-hidden className={`block h-1 w-full bg-gradient-to-r ${accent.bar}`} />
              <div className="p-4">
                <div className="relative grid w-full grid-cols-2 gap-3 text-left">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`Show details for ${now.customerName}`}
                    onClick={() => setOpen(isOpen ? undefined : id)}
                    className="absolute inset-0 z-[5]"
                  />
                  <span className="col-span-2 flex items-start justify-between gap-2 border-b border-[#EDF0F5] pb-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-bold text-[#263650]">
                        <CustomerLink id={id}>{now.customerName}</CustomerLink>
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#69768C]">
                        <ShoppingBag size={12} aria-hidden />
                        {orders.length} orders · <b className="text-[#263650]">{money(sum(orders))}</b> in total
                      </span>
                    </span>
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#F4F6FA] text-[#5B6475] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-[#EEF3FF] text-[#315EE8]' : ''
                      }`}
                    >
                      <ChevronDown size={14} aria-hidden />
                    </span>
                  </span>

                  <span className={`rounded-lg border p-2.5 ${accent.latestBg}`}>
                    <span className={`block text-[10px] font-semibold uppercase tracking-wide ${accent.latestLabel}`}>
                      Latest order
                    </span>
                    <span className="mt-0.5 block truncate font-medium text-[#263650]">{bought(now)}</span>
                    <span className="mt-0.5 block font-bold tabular-nums text-[#263650]">
                      {money(now.total)}
                    </span>
                  </span>

                  <span className="rounded-lg border border-[#EDF0F5] bg-[#F7F8FB] p-2.5">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#69768C]">
                      Order before
                    </span>
                    <span className="mt-0.5 block truncate font-medium text-[#263650]">{bought(before)}</span>
                    <span className="mt-0.5 block font-bold tabular-nums text-[#263650]">
                      {money(before.total)}
                    </span>
                  </span>

                  <span className="col-span-2 flex flex-wrap items-center gap-2 pt-0.5">
                    <Change now={now} before={before} />
                    {changedProduct && (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200/80">
                        Changed product
                      </span>
                    )}
                  </span>
                </div>

                {isOpen && (
                  <ul className="mt-3 divide-y divide-[#EDF0F5] rounded-lg border border-[#EDF0F5] bg-[#F8F9FC] px-3 py-1 shadow-inner">
                    {[...orders].reverse().map((o) => (
                      <li key={o.id}>
                        <Link
                          href={`/orders/${o.id}`}
                          className="flex items-center justify-between gap-3 py-2 transition hover:text-[#315EE8]"
                        >
                          <span className="truncate">
                            <span className="font-bold text-[#263650]">#{o.id}</span> {bought(o)}
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-[#263650]">
                            {money(o.total)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
        {!shown.length && (
          <li className="col-span-full py-6 text-center text-[12px] text-[#8A94A6]">
            {returning.length ? 'No customer matches that name.' : 'No customer has ordered twice yet.'}
          </li>
        )}
      </ul>
    </section>
  );
}