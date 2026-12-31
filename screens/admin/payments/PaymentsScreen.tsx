'use client';
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/shared/ui/Button';
import { useSearchPayments, type PaymentRow } from '@/features/money';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import ProductsPagination from '../products/ProductsPagination';
import FilterDropdown from '../products/FilterDropdown';
import { TYPE_LABELS } from './labels';
import { useCan } from '@/features/auth/hooks/useCan';
import DeliveryPaymentForm from './DeliveryPaymentForm';
import SearchInput from '@/shared/ui/SearchInput';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money } from '../orders/format';
import CustomerLink from '@/shared/ui/CustomerLink';

const NO_FILTERS = { search: '', from: '', to: '' };
type Filters = typeof NO_FILTERS;
const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

function FilterBar({ filters, onChange, dateLabel, children }: {
  filters: Filters; onChange: (patch: Partial<Filters>) => void; dateLabel: string; children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 border-b border-[#E6E9F0] bg-[#F8F9FA] p-4">
      <div className="w-full sm:min-w-72 sm:flex-[2]">
        <span className={LABEL}>Search</span>
        <SearchInput label="Search by customer or product" placeholder="Customer or product name" className="w-full"
          value={filters.search} onChange={(search) => onChange({ search })} />
      </div>
      {(['from', 'to'] as const).map((key) => (
        <label key={key} className="w-full sm:min-w-44 sm:flex-1">
          <span className={LABEL}>{dateLabel} {key}</span>
          <input type="date" value={filters[key]} onChange={(e) => onChange({ [key]: e.target.value })}
            min={key === 'to' ? filters.from || undefined : undefined}
            max={key === 'from' ? filters.to || undefined : undefined}
            className="h-9 w-full rounded-lg border border-[#EDF0F5] bg-white px-3 text-[12px] text-[#14213D] outline-none focus:ring-2 focus:ring-[#2F5BEA]/15" />
        </label>
      ))}
      {children}
      {(filters.search || filters.from || filters.to) && (
        <Button size="sm" variant="ghost" onClick={() => onChange(NO_FILTERS)}>Clear</Button>
      )}
    </div>
  );
}

function Balances() {
  const can = useCan();
  const router = useRouter();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState<'PENDING' | 'PART_PAYMENT'>('PENDING');
  const orders = useSearchProductionOrders({
    search: filters.search || undefined, paidFrom: filters.from || undefined, paidTo: filters.to || undefined,
    paymentStatus: status, excludeRejected: true, sortBy: 'id', sortDirection: 'desc', page, limit,
  });
  const rows = orders.data?.content ?? [];

  return (
    <>
        <FilterBar filters={filters} dateLabel="Paid" onChange={(patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); }}>
          <div className="w-full sm:min-w-44 sm:flex-1">
            <span className={LABEL}>Payment</span>
            <FilterDropdown label="Payment" value={status}
              options={[{ value: 'PENDING', label: 'Not paid yet' }, { value: 'PART_PAYMENT', label: 'Part paid' }]}
              onChange={(v) => { setStatus(v as typeof status); setFilters(NO_FILTERS); setPage(1); }} />
          </div>
        </FilterBar>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Order', 'Product', 'Customer', 'Amount paid', 'Total', 'Amount left'].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {rows.map((o) => (
                <tr key={o.id} onClick={() => can('recordPayment') && router.push(`/payments/${o.id}`)} className="cursor-pointer hover:bg-[#F8F9FF]">
                  <td className="px-5 py-3 font-semibold text-[#14213D]">
                    #{o.id}
                  </td>
                  <td className="px-5 py-3">{o.items.map((i) => i.productName).join(', ')}</td>
                  <td className="px-5 py-3"><CustomerLink id={o.customerId}>{o.customerName}</CustomerLink></td>
                  <td className="px-5 py-3">{money(o.amountPaid)}</td>
                  <td className="px-5 py-3">{money(o.total)}</td>
                  <td className="px-5 py-3 font-semibold text-[#14213D]">{money(o.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="p-8 text-center text-[13px] text-[#8A94A6]">
            {orders.error ? getApiErrorMessage(orders.error) : orders.isPending ? 'Loading…' : 'No orders here.'}
          </p>
        )}
        {orders.data && orders.data.totalElements > 0 && (
          <ProductsPagination noun="orders" data={orders.data} onPageChange={setPage}
            onLimitChange={(n) => { setLimit(n); setPage(1); }} />
        )}
    </>
  );
}

const TYPE_OPTIONS = [{ value: '', label: 'All types' }, ...Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }))];

function History() {
  const router = useRouter();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const payments = useSearchPayments({
    page, limit, type: (type || undefined) as PaymentRow['type'] | undefined,
    search: filters.search || undefined, from: filters.from || undefined, to: filters.to || undefined,
  });
  const rows = payments.data?.content ?? [];

  return (
    <>
      <FilterBar filters={filters} dateLabel="Date" onChange={(patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); }}>
        <div className="w-full sm:min-w-52 sm:flex-1">
          <span className={LABEL}>Type</span>
          <FilterDropdown label="Type" value={type} options={TYPE_OPTIONS} onChange={(v) => { setType(v); setPage(1); }} />
        </div>
      </FilterBar>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
            <tr>
              {['Date', 'Order', 'Product', 'Customer', 'Type', 'Amount', 'Recorded by'].map((h) => (
                <th key={h} className="px-5 py-3 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF0F5]">
            {rows.map((p) => (
              <tr key={p.id} onClick={() => router.push(`/payments/details/${p.id}`)} className="cursor-pointer hover:bg-[#F8F9FF]">
                <td className="px-5 py-3">{p.recordedAt ? new Date(p.recordedAt).toLocaleDateString('en-NG') : 'Earlier'}</td>
                <td className="px-5 py-3 font-semibold text-[#14213D]">
                  <Link href={`/payments/details/${p.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">{p.orderId ? `#${p.orderId}` : 'View'}</Link>
                </td>
                <td className="px-5 py-3">{p.productName}</td>
                <td className="px-5 py-3"><CustomerLink id={p.customerId}>{p.customerName}</CustomerLink></td>
                <td className="px-5 py-3">{TYPE_LABELS[p.type]}
                  {p.type === 'DELIVERY' && (
                    <span className="block text-[11px] text-[#8A94A6]">{p.outgoing ? `Paid to ${p.courierName}` : 'From customer'}</span>
                  )}</td>
                <td className={`px-5 py-3 font-semibold ${p.outgoing || p.type === 'DISBURSEMENT' ? 'text-[#B42318]' : 'text-[#067647]'}`}>
                  {p.outgoing || p.type === 'DISBURSEMENT' ? '−' : '+'}{money(p.amount)}
                </td>
                <td className="px-5 py-3">{p.recordedBy ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="p-8 text-center text-[13px] text-[#8A94A6]">
          {payments.error ? getApiErrorMessage(payments.error) : payments.isPending ? 'Loading…' : 'No payments found.'}
        </p>
      )}
      {payments.data && payments.data.totalElements > 0 && (
        <ProductsPagination noun="payments" data={payments.data} onPageChange={setPage}
          onLimitChange={(n) => { setLimit(n); setPage(1); }} />
      )}
    </>
  );
}

export default function PaymentsScreen() {
  const [tab, setTab] = useState<'history' | 'balances' | 'delivery'>('history');
  const can = useCan();

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Payments</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">Money received from customers, and sent for materials and staff requests.</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={tab === 'history' ? 'primary' : 'secondary'} aria-pressed={tab === 'history'} onClick={() => setTab('history')}>History</Button>
          <Button size="sm" variant={tab === 'balances' ? 'primary' : 'secondary'} aria-pressed={tab === 'balances'} onClick={() => setTab('balances')}>Record a payment</Button>
          {can('recordPayment') && (<Button size="sm" variant={tab === 'delivery' ? 'primary' : 'secondary'} aria-pressed={tab === 'delivery'} onClick={() => setTab('delivery')}>Record delivery</Button>)}
        </div>
      </header>
      <section className={`${CARD} ${tab === 'delivery' ? '' : 'overflow-hidden'}`}>
        {tab === 'history' ? <History /> : tab === 'balances' ? <Balances /> : <DeliveryPaymentForm onSaved={() => setTab('history')} />}
      </section>
    </main>
  );
}