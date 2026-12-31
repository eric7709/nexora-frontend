'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Banknote, Factory, LayoutDashboard, ShoppingCart, Truck, Wallet, type LucideIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import ReturningCustomersPanel from './ReturningCustomersPanel';
import InsightsPanel from './InsightsPanel';
import BirthdayNotice from './BirthdayNotice';
import DateRange, { day } from '../shared/DateRange';
import axios from '@/shared/utils/axiosInstance';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { money } from '../orders/format';
import CustomerLink from '@/shared/ui/CustomerLink';

const PANEL = 'rounded-2xl border border-[#EDF0F5] bg-white shadow-[0_8px_20px_-14px_rgba(38,54,80,0.18)]';

type Due = { orderId: number; customerId: number; customer: string; product: string; quantity: number };
type Dashboard = { orders: number; sales: number; paymentCount: number; paymentTotal: number; toDeliver: Due[]; toStart: Due[] };

type StatCardKey = 'sales' | 'orders' | 'payments' | 'deliver' | 'start';

type StatCardConfig = {
  key: StatCardKey;
  label: string;
  fallbackNote: string;
  Icon: LucideIcon;
  surface: string;
  border: string;
  badge: string;
  valueTone: string;
  shadow: string;
  hoverShadow: string;
};

const units = (rows: Due[]) => rows.reduce((sum, r) => sum + r.quantity, 0).toLocaleString('en-NG');

const STAT_CARDS: readonly StatCardConfig[] = [
  {
    key: 'sales',
    label: 'Sales value',
    fallbackNote: 'For these dates',
    Icon: Banknote,
    surface: 'from-[#EFF6FF] to-white',
    border: '#BFDBFE',
    badge: 'bg-blue-100/80 text-[#2563EB] ring-1 ring-blue-200/80',
    valueTone: 'text-[#1D4ED8]',
    shadow: '0 12px 26px -14px rgba(37, 99, 235, 0.24)',
    hoverShadow: 'hover:shadow-[0_18px_32px_-14px_rgba(37,99,235,0.34)]',
  },
  {
    key: 'orders',
    label: 'Total orders',
    fallbackNote: 'For these dates',
    Icon: ShoppingCart,
    surface: 'from-[#F5F3FF] to-white',
    border: '#DDD6FE',
    badge: 'bg-violet-100/80 text-[#7C3AED] ring-1 ring-violet-200/80',
    valueTone: 'text-[#263650]',
    shadow: '0 12px 26px -14px rgba(124, 58, 237, 0.2)',
    hoverShadow: 'hover:shadow-[0_18px_32px_-14px_rgba(124,58,237,0.3)]',
  },
  {
    key: 'payments',
    label: 'Payments received',
    fallbackNote: 'Payments: 0',
    Icon: Wallet,
    surface: 'from-[#ECFDF5] to-white',
    border: '#A7F3D0',
    badge: 'bg-emerald-100/80 text-[#059669] ring-1 ring-emerald-200/80',
    valueTone: 'text-[#263650]',
    shadow: '0 12px 26px -14px rgba(5, 150, 105, 0.2)',
    hoverShadow: 'hover:shadow-[0_18px_32px_-14px_rgba(5,150,105,0.3)]',
  },
  {
    key: 'deliver',
    label: 'Units to deliver',
    fallbackNote: 'Scheduled',
    Icon: Truck,
    surface: 'from-[#FFFBEB] to-white',
    border: '#FDE68A',
    badge: 'bg-amber-100/80 text-[#D97706] ring-1 ring-amber-200/80',
    valueTone: 'text-[#263650]',
    shadow: '0 12px 26px -14px rgba(217, 119, 6, 0.2)',
    hoverShadow: 'hover:shadow-[0_18px_32px_-14px_rgba(217,119,6,0.3)]',
  },
  {
    key: 'start',
    label: 'Units to start',
    fallbackNote: 'Not yet in production',
    Icon: Factory,
    surface: 'from-[#FDF2F8] to-white',
    border: '#FBCFE8',
    badge: 'bg-pink-100/80 text-[#DB2777] ring-1 ring-pink-200/80',
    valueTone: 'text-[#263650]',
    shadow: '0 12px 26px -14px rgba(219, 39, 119, 0.2)',
    hoverShadow: 'hover:shadow-[0_18px_32px_-14px_rgba(219,39,119,0.3)]',
  },
];

function DueList({ title, rows, accent }: { title: string; rows: Due[]; accent: 'amber' | 'rose' }) {
  const isAmber = accent === 'amber';

  const headerBadge = isAmber
    ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
    : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200/80';

  const topStrip = isAmber
    ? 'from-amber-300/80 to-orange-300/80'
    : 'from-rose-300/80 to-pink-300/80';

  const badgeTone = isAmber
    ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/90 shadow-[0_4px_10px_-4px_rgba(245,158,11,0.28)]'
    : 'bg-rose-50 text-rose-900 ring-1 ring-rose-200/90 shadow-[0_4px_10px_-4px_rgba(244,63,94,0.28)]';

  const rowSurface = isAmber
    ? 'border-[#EDF0F5] bg-[#FAFBFD] shadow-[0_6px_14px_-10px_rgba(217,119,6,0.22)] hover:border-amber-200 hover:bg-amber-50/40 hover:shadow-[0_10px_18px_-10px_rgba(217,119,6,0.3)]'
    : 'border-[#EDF0F5] bg-[#FAFBFD] shadow-[0_6px_14px_-10px_rgba(225,29,72,0.22)] hover:border-rose-200 hover:bg-rose-50/40 hover:shadow-[0_10px_18px_-10px_rgba(225,29,72,0.3)]';

  return (
    <section className={`${PANEL} relative overflow-hidden p-5`}>
      <span aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${topStrip}`} />
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#263650]">{title}</h2>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${headerBadge}`}>
          {rows.length}
        </span>
      </div>
      <ul className="mt-3.5 space-y-2 text-[13px]">
        {rows.map((r, i) => (
          <li key={i}>
            <div
              className={`relative flex items-center gap-3 rounded-xl border p-3 transition duration-200 hover:-translate-y-0.5 ${rowSurface}`}
            >
              <span className={`min-w-14 rounded-lg px-2.5 py-2 text-center text-[12px] font-semibold tabular-nums ${badgeTone}`}>
                {r.quantity.toLocaleString('en-NG')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-[#263650]">{r.product}</span>
                <span className="text-[11px] text-[#69768C]">
                  <CustomerLink id={r.customerId}>{r.customer}</CustomerLink> · <Link href={`/orders/${r.orderId}`} className="after:absolute after:inset-0">Order #{r.orderId}</Link>
                </span>
              </span>
            </div>
          </li>
        ))}
      </ul>
      {!rows.length && <p className="py-4 text-[12px] text-[#8A94A6]">Nothing scheduled.</p>}
    </section>
  );
}

export default function DashboardScreen() {
  const today = day(new Date());
  const [range, setRange] = useState({ from: today, to: today });
  const { from, to } = range;
  const { data, error } = useQuery<Dashboard, Parameters<typeof getApiErrorMessage>[0]>({
    queryKey: ['statistics', 'dashboard', from, to],
    queryFn: () => axios.get<Dashboard>('/api/statistics/dashboard', { params: { from, to } }).then((r) => r.data),
  });

  const values: Record<StatCardKey, { value: string; note: string }> = data
    ? {
        sales: { value: money(data.sales), note: 'For these dates' },
        orders: { value: String(data.orders), note: 'For these dates' },
        payments: { value: money(data.paymentTotal), note: `Payments: ${data.paymentCount}` },
        deliver: { value: units(data.toDeliver), note: 'Scheduled' },
        start: { value: units(data.toStart), note: 'Not yet in production' },
      }
    : {
        sales: { value: '—', note: '' },
        orders: { value: '—', note: '' },
        payments: { value: '—', note: '' },
        deliver: { value: '—', note: '' },
        start: { value: '—', note: '' },
      };

  return (
    <main className="min-h-full space-y-4 bg-[#F7F8FB] p-3 lg:p-5">
      <BirthdayNotice />
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EAF3] bg-white px-5 py-4 shadow-[0_8px_20px_-14px_rgba(38,54,80,0.16)]">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80">
            <LayoutDashboard size={17} aria-hidden />
          </span>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263650]">Dashboard</h1>
        </div>
        <DateRange value={range} onChange={setRange} />
      </header>
      {!data ? (
        <p className="p-10 text-center text-[13px] text-[#5B6475]">{error ? getApiErrorMessage(error) : 'Loading…'}</p>
      ) : (
        <>
          <dl className="grid auto-rows-fr gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
            {STAT_CARDS.map(({ key, label, fallbackNote, Icon, surface, border, badge, valueTone, shadow, hoverShadow }, i) => {
              const metric = values[key];
              return (
                <div
                  key={key}
                  style={{ borderColor: border, boxShadow: shadow }}
                  className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-b ${surface} p-4 transition duration-200 hover:-translate-y-0.5 ${hoverShadow} last:sm:col-span-2 last:xl:col-span-1`}
                >
                  <dt className="flex items-center justify-between gap-3 text-[12px] font-medium text-[#475569]">
                    {label}
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${badge}`}>
                      <Icon size={15} aria-hidden />
                    </span>
                  </dt>
                  <dd className={`mt-2.5 break-words font-bold tabular-nums tracking-tight ${valueTone} ${i === 0 ? 'text-[26px]' : 'text-[22px]'}`}>
                    {metric.value}
                  </dd>
                  <dd className="mt-1 text-[11px] text-[#69768C]">{metric.note || fallbackNote}</dd>
                </div>
              );
            })}
          </dl>
          <div className="space-y-4">
            <InsightsPanel from={from} to={to} />
          </div>
          <ReturningCustomersPanel />
          <div className="grid gap-3 lg:grid-cols-2">
            <DueList title="To be delivered" rows={data.toDeliver} accent="amber" />
            <DueList title="To start production" rows={data.toStart} accent="rose" />
          </div>
        </>
      )}
    </main>
  );
}