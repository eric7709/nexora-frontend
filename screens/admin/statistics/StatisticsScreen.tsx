'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Clock,
  Minus,
  Package,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import axios from '@/shared/utils/axiosInstance';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money } from '../orders/format';
import DateRange, { presets } from '../shared/DateRange';
import CustomerLink from '@/shared/ui/CustomerLink';

type Row = { id: string; name: string; count: number; revenue: number };
type Time = { name: string; count: number; hours: number };
type Lists = 'categories' | 'customers' | 'salesPeople' | 'forms' | 'products' | 'companies';
type Period = { orders: number; revenue: number; roles: Time[]; turnaround: Time[] } & Record<Lists, Row[]>;
type Stats = { current: Period; previous: Period; today: Period; lastMonthDay: Period };

const SECTIONS: readonly {
  key: Lists;
  title: string;
  bar: string;
  shadow: string;
  badge: string;
}[] = [
    {
      key: 'products',
      title: 'Top Products',
      bar: 'from-[#3B82F6] to-[#6366F1]',
      shadow: 'shadow-[0_10px_24px_-14px_rgba(37,99,235,0.2)]',
      badge: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80',
    },
    {
      key: 'customers',
      title: 'Top Customers',
      bar: 'from-[#8B5CF6] to-[#A855F7]',
      shadow: 'shadow-[0_10px_24px_-14px_rgba(124,58,237,0.18)]',
      badge: 'bg-violet-50 text-[#7C3AED] ring-1 ring-violet-200/80',
    },
    {
      key: 'companies',
      title: 'Top Companies',
      bar: 'from-[#10B981] to-[#14B8A6]',
      shadow: 'shadow-[0_10px_24px_-14px_rgba(5,150,105,0.18)]',
      badge: 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200/80',
    },
    {
      key: 'salesPeople',
      title: 'Top Sales People',
      bar: 'from-[#F59E0B] to-[#F97316]',
      shadow: 'shadow-[0_10px_24px_-14px_rgba(217,119,6,0.18)]',
      badge: 'bg-amber-50 text-[#D97706] ring-1 ring-amber-200/80',
    },
    {
      key: 'forms',
      title: 'Top Forms',
      bar: 'from-[#EC4899] to-[#F43F5E]',
      shadow: 'shadow-[0_10px_24px_-14px_rgba(219,39,119,0.18)]',
      badge: 'bg-pink-50 text-[#DB2777] ring-1 ring-pink-200/80',
    },
    {
      key: 'categories',
      title: 'Top Categories',
      bar: 'from-[#0EA5E9] to-[#6366F1]',
      shadow: 'shadow-[0_10px_24px_-14px_rgba(2,132,199,0.18)]',
      badge: 'bg-sky-50 text-[#0284C7] ring-1 ring-sky-200/80',
    },
  ];

const KPI_CARDS = [
  {
    label: 'Today’s sales',
    surface: 'from-[#EFF6FF] to-white',
    border: '#BFDBFE',
    badge: 'bg-blue-100/80 text-[#2563EB] ring-1 ring-blue-200/80',
    valueTone: 'text-[#1D4ED8]',
    shadow: '0 12px 26px -14px rgba(37, 99, 235, 0.22)',
    Icon: TrendingUp,
  },
  {
    label: 'Today’s orders',
    surface: 'from-[#F5F3FF] to-white',
    border: '#DDD6FE',
    badge: 'bg-violet-100/80 text-[#7C3AED] ring-1 ring-violet-200/80',
    valueTone: 'text-[#14213D]',
    shadow: '0 12px 26px -14px rgba(124, 58, 237, 0.2)',
    Icon: ShoppingCart,
  },
  {
    label: 'Revenue',
    surface: 'from-[#ECFDF5] to-white',
    border: '#A7F3D0',
    badge: 'bg-emerald-100/80 text-[#059669] ring-1 ring-emerald-200/80',
    valueTone: 'text-[#047857]',
    shadow: '0 12px 26px -14px rgba(5, 150, 105, 0.2)',
    Icon: BarChart3,
  },
  {
    label: 'Orders',
    surface: 'from-[#FFFBEB] to-white',
    border: '#FDE68A',
    badge: 'bg-amber-100/80 text-[#D97706] ring-1 ring-amber-200/80',
    valueTone: 'text-[#14213D]',
    shadow: '0 12px 26px -14px rgba(217, 119, 6, 0.2)',
    Icon: Package,
  },
] as const;

const duration = (h: number) => (h < 24 ? `${h.toFixed(1)} hrs` : `${(h / 24).toFixed(1)} days`);

function Change({ now, before, invert = false }: { now: number; before: number; invert?: boolean }) {
  if (!before) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
        {now ? 'New' : '—'}
      </span>
    );
  }
  const percent = Math.round(((now - before) / before) * 100);
  if (!percent) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
        <Minus size={11} aria-hidden />
        0%
      </span>
    );
  }
  const positive = invert ? percent < 0 : percent > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ring-1 ${positive
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
          : 'bg-rose-50 text-rose-700 ring-rose-200/80'
        }`}
    >
      {percent > 0 ? <ArrowUpRight size={12} aria-hidden /> : <ArrowDownRight size={12} aria-hidden />}
      {percent > 0 ? '+' : ''}
      {percent}%
    </span>
  );
}

type PanelRow = { customerId?: number;
  key: string;
  name: string;
  value: string;
  share: number;
  extra: React.ReactNode;
};

function Panel({
  title,
  note,
  rows,
  bar = 'from-[#3B82F6] to-[#8B5CF6]',
  shadow = 'shadow-[0_10px_24px_-14px_rgba(38,54,80,0.18)]',
  badge = 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/80',
  icon: Icon = Sparkles,
}: {
  title: string;
  note?: string;
  rows: PanelRow[];
  bar?: string;
  shadow?: string;
  badge?: string;
  icon?: typeof Sparkles;
}) {
  return (
    <section className={`${CARD} relative overflow-hidden border border-[#EDF0F5] bg-white p-5 ${shadow}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#14213D]">
            <span className={`grid h-7 w-7 place-items-center rounded-lg ${badge}`}>
              <Icon size={14} aria-hidden />
            </span>
            {title}
          </h2>
          {note && <p className="mt-1 text-[11px] text-[#69768C]">{note}</p>}
        </div>
        <span className="rounded-full bg-[#F4F6FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B6475]">
          {rows.length}
        </span>
      </div>

      <ol className="mt-4 space-y-2.5 text-[13px]">
        {rows.map((r, i) => {
          const rankTone =
            i === 0
              ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-200/80'
              : i === 1
                ? 'bg-slate-200/80 text-slate-700 ring-1 ring-slate-300/70'
                : i === 2
                  ? 'bg-orange-100/80 text-orange-800 ring-1 ring-orange-200/80'
                  : 'bg-[#F1F3F9] text-[#5B6475]';

          return (
            <li
              key={r.key}
              className="flex items-center gap-3 rounded-xl border border-[#EDF0F5] bg-[#FAFBFD] px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:border-[#DCE3F2] hover:bg-white hover:shadow-[0_8px_18px_-12px_rgba(38,54,80,0.18)]"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${rankTone}`}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-semibold capitalize text-[#14213D]">{r.customerId ? <CustomerLink id={r.customerId}>{r.name.toLowerCase()}</CustomerLink> : r.name.toLowerCase()}</span>
                  <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[#5B6475]">{r.value}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E9EDF5]">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar} transition-all duration-300`}
                    style={{ width: `${Math.max(0, Math.min(100, r.share))}%` }}
                  />
                </div>
              </div>
              <span className="w-16 shrink-0 text-right">{r.extra}</span>
            </li>
          );
        })}
      </ol>
      {!rows.length && <p className="py-4 text-[12px] text-[#8A94A6]">No data for these dates.</p>}
    </section>
  );
}

export default function StatisticsScreen() {
  const [range, setRange] = useState(() => presets()[3][1]);
  const { from, to } = range;
  const [by, setBy] = useState<'revenue' | 'count'>('revenue');

  const { data, error } = useQuery<Stats, Parameters<typeof getApiErrorMessage>[0]>({
    queryKey: ['statistics', from, to],
    queryFn: () => axios.get<Stats>('/api/statistics', { params: { from, to } }).then((r) => r.data),
  });

  const times = (rows: Time[], unit: string) =>
    rows.slice(0, 10).map((t) => ({
      key: t.name,
      name: t.name,
      value: duration(t.hours),
      share: (t.hours / Math.max(...rows.map((r) => r.hours), 0.001)) * 100,
      extra: <span className="text-[11px] font-medium text-[#69768C]">{t.count} {unit}</span>,
    }));

  const kpiValues = data
    ? [
      { value: money(data.today.revenue), now: data.today.revenue, before: data.lastMonthDay.revenue },
      { value: String(data.today.orders), now: data.today.orders, before: data.lastMonthDay.orders },
      { value: money(data.current.revenue), now: data.current.revenue, before: data.previous.revenue },
      { value: String(data.current.orders), now: data.current.orders, before: data.previous.orders },
    ]
    : [];

  return (
    <main className="min-h-full space-y-4 bg-[#F7F8FB] p-3 lg:p-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EAF3] bg-white px-5 py-4 shadow-[0_8px_20px_-14px_rgba(38,54,80,0.16)]">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80">
            <BarChart3 size={17} aria-hidden />
          </span>
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[#263650]">Statistics</h1>
            <p className="mt-0.5 text-[12px] text-[#69768C]">
              Compared with the same dates last month. Revenue is order value.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-full bg-[#F1F4F9] p-1 ring-1 ring-[#E2E8F0]">
            {(['revenue', 'count'] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={by === k}
                onClick={() => setBy(k)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition ${by === k
                    ? 'bg-[#2563EB] text-white shadow-[0_4px_12px_-4px_rgba(37,99,235,0.45)]'
                    : 'text-[#475569] hover:text-[#263650]'
                  }`}
              >
                {k}
              </button>
            ))}
          </div>
          <DateRange value={range} onChange={setRange} />
        </div>
      </header>

      {!data ? (
        <p className="rounded-2xl border border-[#EDF0F5] bg-white p-10 text-center text-[13px] text-[#5B6475] shadow-[0_8px_20px_-14px_rgba(38,54,80,0.16)]">
          {error ? getApiErrorMessage(error) : 'Loading…'}
        </p>
      ) : (
        <>
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {KPI_CARDS.map(({ label, surface, border, badge, valueTone, shadow, Icon }, idx) => {
              const metric = kpiValues[idx];
              return (
                <div
                  key={label}
                  style={{ borderColor: border, boxShadow: shadow }}
                  className={`rounded-2xl border bg-gradient-to-b ${surface} p-5 transition duration-200 hover:-translate-y-0.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B6475]">{label}</p>
                    <span className={`grid h-8 w-8 place-items-center rounded-lg ${badge}`}>
                      <Icon size={15} aria-hidden />
                    </span>
                  </div>
                  <p className={`mt-2.5 text-[24px] font-extrabold tabular-nums tracking-tight ${valueTone}`}>
                    {metric.value}
                  </p>
                  <div className="mt-2">
                    <Change now={metric.now} before={metric.before} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            {SECTIONS.map(({ key, title, bar, shadow, badge }) => {
              const top = [...data.current[key]].sort((a, b) => b[by] - a[by]).slice(0, 10);
              const icon = key === 'customers' ? Users : key === 'products' ? Package : BarChart3;
              return (
                <Panel
                  key={key}
                  title={title}
                  bar={bar}
                  shadow={shadow}
                  badge={badge}
                  icon={icon}
                  rows={top.map((r) => ({
                    key: r.id,
                    name: r.name,
                    customerId: key === 'customers' ? Number(r.id) : undefined,
                    value: `${r.count} · ${money(r.revenue)}`,
                    share: top[0][by] ? (r[by] / top[0][by]) * 100 : 0,
                    extra: (
                      <Change
                        now={r[by]}
                        before={data.previous[key].find((p) => p.id === r.id)?.[by] ?? 0}
                      />
                    ),
                  }))}
                />
              );
            })}

            <Panel
              title="Fastest Roles"
              note="Average time to complete their step"
              bar="from-[#10B981] to-[#14B8A6]"
              shadow="shadow-[0_10px_24px_-14px_rgba(5,150,105,0.18)]"
              badge="bg-emerald-50 text-[#059669] ring-1 ring-emerald-200/80"
              icon={Clock}
              rows={times(data.current.roles, 'steps')}
            />
            <Panel
              title="Quickest Products"
              note="Order to delivery"
              bar="from-[#0EA5E9] to-[#3B82F6]"
              shadow="shadow-[0_10px_24px_-14px_rgba(2,132,199,0.18)]"
              badge="bg-sky-50 text-[#0284C7] ring-1 ring-sky-200/80"
              icon={TrendingUp}
              rows={times(data.current.turnaround, 'orders')}
            />
            <Panel
              title="Slowest Products"
              note="Order to delivery"
              bar="from-[#F43F5E] to-[#FB923C]"
              shadow="shadow-[0_10px_24px_-14px_rgba(225,29,72,0.18)]"
              badge="bg-rose-50 text-[#E11D48] ring-1 ring-rose-200/80"
              icon={Clock}
              rows={times([...data.current.turnaround].reverse(), 'orders')}
            />
          </div>
        </>
      )}
    </main>
  );
}