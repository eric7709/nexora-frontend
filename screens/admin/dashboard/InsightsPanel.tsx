'use client';
import Link from 'next/link';
import { AlertTriangle, Clock, Layers, TrendingUp, Users, Wallet } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { money } from '../orders/format';
import CustomerLink from '@/shared/ui/CustomerLink';

const PANEL =
  'rounded-2xl border border-[#EDF0F5] bg-white shadow-[0_8px_20px_-14px_rgba(38,54,80,0.18)]';

type Group = { customers: number; orders: number; revenue: number };
type Line = {
  orderId: number;
  customerId: number;
  customer: string;
  sales: number;
  cost: number | null;
  owed: number;
};
type Insights = {
  newCustomers: Group;
  returningCustomers: Group;
  orders: Line[];
  carriedOver: Line[];
};

const total = (values: number[]) => values.reduce((sum, v) => sum + v, 0);
const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export default function InsightsPanel({ from, to }: { from: string; to: string }) {
  const { data, error } = useQuery<Insights, Parameters<typeof getApiErrorMessage>[0]>({
    queryKey: ['statistics', 'insights', from, to],
    queryFn: () => axios.get<Insights>('/api/statistics/insights', { params: { from, to } }).then((r) => r.data),
  });

  if (error) {
    return (
      <p
        role="alert"
        className={`${PANEL} border-rose-200 bg-rose-50/70 p-5 text-[13px] font-medium text-[#B42318]`}
      >
        {getApiErrorMessage(error)}
      </p>
    );
  }

  if (!data) {
    return <div className={`${PANEL} h-44 animate-pulse bg-[#F7F8FB]`} />;
  }

  const { newCustomers: fresh, returningCustomers: back, orders } = data;
  const revenue = fresh.revenue + back.revenue;
  const freshPct = percent(fresh.revenue, revenue);
  const backPct = revenue > 0 ? Math.max(0, 100 - freshPct) : 0;

  const costed = orders.filter((o): o is Line & { cost: number } => o.cost !== null);
  const sales = total(costed.map((o) => o.sales));
  const cost = total(costed.map((o) => o.cost));
  const profit = sales - cost;
  const profitMargin = percent(profit, sales);
  const owing = orders.filter((o) => o.owed > 0).sort((a, b) => b.owed - a.owed);
  const totalOwed = total(owing.map((o) => o.owed));

  // Weakest margin first, so problem orders are at the top.
  const ranked = [...costed].sort(
    (a, b) => percent(a.sales - a.cost, a.sales) - percent(b.sales - b.cost, b.sales),
  );

  const perCustomer = new Map<number, { name: string; orders: number; revenue: number }>();
  orders.forEach((o) => {
    const c = perCustomer.get(o.customerId) ?? { name: o.customer, orders: 0, revenue: 0 };
    perCustomer.set(o.customerId, { ...c, orders: c.orders + 1, revenue: c.revenue + o.sales });
  });
  const shares = [...perCustomer].sort((a, b) => b[1].revenue - a[1].revenue);

  const kpiCards = [
    {
      label: 'Profit after materials',
      value: money(profit),
      note: `${profitMargin}% margin`,
      Icon: TrendingUp,
      surface: 'from-[#ECFDF5] to-white',
      border: '#A7F3D0',
      badge: 'bg-emerald-100/80 text-[#059669] ring-1 ring-emerald-200/80',
      valueTone: 'text-[#047857]',
      shadow: '0 12px 26px -14px rgba(5, 150, 105, 0.2)',
    },
    {
      label: 'Material cost',
      value: money(cost),
      note: `${costed.length} of ${orders.length} orders costed`,
      Icon: Layers,
      surface: 'from-[#EEF2FF] to-white',
      border: '#C7D2FE',
      badge: 'bg-indigo-100/80 text-[#4F46E5] ring-1 ring-indigo-200/80',
      valueTone: 'text-[#263650]',
      shadow: '0 12px 26px -14px rgba(79, 70, 229, 0.18)',
    },
    {
      label: 'Customers still owe',
      value: money(totalOwed),
      note: `Orders with a balance: ${owing.length}`,
      Icon: Wallet,
      surface: 'from-[#FFF7ED] to-white',
      border: '#FED7AA',
      badge: 'bg-orange-100/80 text-[#EA580C] ring-1 ring-orange-200/80',
      valueTone: 'text-[#C2410C]',
      shadow: '0 12px 26px -14px rgba(234, 88, 12, 0.2)',
    },
  ];

  const shareBars = [
    'from-[#3B82F6] to-[#6366F1]',
    'from-[#8B5CF6] to-[#A855F7]',
    'from-[#10B981] to-[#14B8A6]',
    'from-[#F59E0B] to-[#F97316]',
    'from-[#EC4899] to-[#F43F5E]',
  ];

  return (
    <div className="space-y-4">
      <section className={`${PANEL} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80">
              <Users size={16} aria-hidden />
            </span>
            <h2 className="text-[16px] font-semibold text-[#263650]">New Customers vs Existing Customers</h2>
          </div>
          <span className="rounded-full bg-[#F4F6FA] px-3 py-1 text-[11px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
            Total: {money(revenue)}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-6">
          <div
            aria-hidden
            className="grid h-36 w-36 shrink-0 place-items-center rounded-full shadow-[0_10px_22px_-12px_rgba(37,99,235,0.25)]"
            style={{
              background: revenue
                ? `conic-gradient(#3B82F6 0% ${freshPct}%, #C4B5FD ${freshPct}% 100%)`
                : '#EEF1F6',
            }}
          >
            <span className="grid h-24 w-24 place-items-center rounded-full bg-white text-center shadow-inner">
              <span>
                <span className="block text-[10px] font-medium uppercase tracking-wide text-[#69768C]">New</span>
                <span className="block text-[16px] font-bold tabular-nums text-[#2563EB]">{freshPct}%</span>
              </span>
            </span>
          </div>

          <div className="grid min-w-52 flex-1 gap-3 sm:grid-cols-2">
            {(
              [
                [
                  'New Customers',
                  fresh,
                  freshPct,
                  'from-[#EFF6FF] to-white border-[#BFDBFE]',
                  'bg-[#3B82F6]',
                  'shadow-[0_8px_18px_-12px_rgba(37,99,235,0.22)]',
                ],
                [
                  'Existing Customers',
                  back,
                  backPct,
                  'from-[#F5F3FF] to-white border-[#DDD6FE]',
                  'bg-[#8B5CF6]',
                  'shadow-[0_8px_18px_-12px_rgba(139,92,246,0.2)]',
                ],
              ] as const
            ).map(([label, group, pct, surface, dot, cardShadow]) => (
              <div
                key={label}
                className={`rounded-xl border bg-gradient-to-b ${surface} p-3.5 ${cardShadow}`}
              >
                <p className="flex items-center gap-2 text-[12px] font-medium text-[#263650]">
                  <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                  {label}
                  <b className="ml-auto tabular-nums text-[#263650]">{pct}%</b>
                </p>
                <p className="mt-1.5 text-[19px] font-bold tabular-nums text-[#263650]">
                  {money(group.revenue)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#69768C]">
                  Customers: {group.customers} · Orders: {group.orders}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${PANEL} p-5`}>
        <h2 className="text-[16px] font-semibold text-[#263650]">Profit and money owed</h2>
        <div className="mt-3.5 grid gap-3.5 sm:grid-cols-3">
          {kpiCards.map(({ label, value, note, Icon, surface, border, badge, valueTone, shadow }) => (
            <div
              key={label}
              style={{ borderColor: border, boxShadow: shadow }}
              className={`rounded-xl border bg-gradient-to-b ${surface} p-4 transition duration-200 hover:-translate-y-0.5`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-[#475569]">{label}</p>
                <span className={`grid h-8 w-8 place-items-center rounded-lg ${badge}`}>
                  <Icon size={15} aria-hidden />
                </span>
              </div>
              <p className={`mt-2 text-[22px] font-bold tabular-nums tracking-tight ${valueTone}`}>{value}</p>
              <p className="mt-0.5 text-[11px] text-[#69768C]">{note}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {(
            [
              {
                title: 'Lowest margin orders',
                pill: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
                rows: ranked.slice(0, 5).map(
                  (o) => [o, `${money(o.sales - o.cost)} (${percent(o.sales - o.cost, o.sales)}%)`] as const,
                ),
                empty: 'No costed orders in these dates.',
              },
              {
                title: 'Biggest balances',
                pill: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
                rows: owing.slice(0, 5).map((o) => [o, money(o.owed)] as const),
                empty: 'Nothing owed on these orders.',
              },
            ] as const
          ).map(({ title, pill, rows, empty }) => (
            <div
              key={title}
              className="rounded-xl border border-[#EDF0F5] bg-[#FAFBFD] p-4 shadow-[0_6px_14px_-10px_rgba(38,54,80,0.16)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[12px] font-bold text-[#263650]">{title}</h3>
                <AlertTriangle size={14} className="text-[#8A94A6]" aria-hidden />
              </div>
              <ul className="mt-2 divide-y divide-[#EDF0F5] text-[12px]">
                {rows.map(([o, value]) => (
                  <li key={o.orderId}>
                    <div
                      className="relative flex items-center justify-between gap-3 rounded-lg px-1.5 py-2 transition hover:bg-[#EEF3FF] hover:text-[#315EE8]"
                    >
                      <span className="truncate font-medium text-[#263650]">
                        <Link href={`/orders/${o.orderId}`} className="after:absolute after:inset-0">#{o.orderId}</Link> · <CustomerLink id={o.customerId}>{o.customer}</CustomerLink>
                      </span>
                      <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${pill}`}>
                        {value}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              {!rows.length && <p className="py-2 text-[12px] text-[#8A94A6]">{empty}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className={`${PANEL} p-5`}>
        <h2 className="text-[16px] font-semibold text-[#263650]">Order summary</h2>
        <div className="mt-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-3.5 shadow-[0_6px_14px_-10px_rgba(38,54,80,0.16)]">
            <p className="text-[13px] font-medium text-[#475569]">Orders in these dates</p>
            <p className="text-[22px] font-bold tabular-nums text-[#263650]">{orders.length}</p>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-200/70 bg-amber-50/40 px-4 py-3.5 shadow-[0_6px_14px_-10px_rgba(217,119,6,0.2)]">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-[#B54708]" aria-hidden />
              <p className="text-[13px] font-medium text-[#475569]">Carried over, not yet delivered</p>
            </div>
            <p className="text-[22px] font-bold tabular-nums text-[#B54708]">{data.carriedOver.length}</p>
          </div>
        </div>

        {data.carriedOver.length > 0 && (
          <ul className="mt-3 divide-y divide-[#EDF0F5] rounded-xl border border-[#EDF0F5] bg-[#FAFBFD] px-3 text-[12px]">
            {data.carriedOver.slice(0, 10).map((o) => (
              <li key={o.orderId}>
                <div
                  className="relative flex justify-between gap-3 py-2 transition hover:text-[#315EE8]"
                >
                  <span className="truncate font-medium text-[#263650]">
                    <Link href={`/orders/${o.orderId}`} className="after:absolute after:inset-0">#{o.orderId}</Link> · <CustomerLink id={o.customerId}>{o.customer}</CustomerLink>
                  </span>
                  <span className="font-semibold tabular-nums text-[#263650]">{money(o.sales)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <h3 className="mt-5 text-[12px] font-bold text-[#263650]">Revenue share per customer</h3>
        <ul className="mt-1 space-y-1 text-[12px]">
          {shares.slice(0, 10).map(([id, c], idx) => {
            const pct = percent(c.revenue, revenue);
            const barGradient = shareBars[idx % shareBars.length];
            return (
              <li key={id} className="py-2">
                <span className="flex justify-between gap-3">
                  <span className="truncate font-medium text-[#263650]">
                    <CustomerLink id={id}>{c.name}</CustomerLink> · Orders: {c.orders}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-[#263650]">
                    {money(c.revenue)} · {pct}%
                  </span>
                </span>
                <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#EEF1F6]">
                  <span
                    className={`block h-full rounded-full bg-gradient-to-r ${barGradient}`}
                    style={{ width: `${pct}%` }}
                  />
                </span>
              </li>
            );
          })}
        </ul>
        {!shares.length && <p className="py-2 text-[12px] text-[#8A94A6]">No orders in these dates.</p>}
      </section>
    </div>
  );
}