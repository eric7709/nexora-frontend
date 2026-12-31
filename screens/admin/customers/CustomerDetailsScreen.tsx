'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import Button from '@/shared/ui/Button';
import { useCan } from '@/features/auth/hooks/useCan';
import { useCustomer } from '@/features/customer/hooks/useCustomer';
import { companyApi } from '@/shared/api/productionApi';
import { monthName } from '@/shared/utils/birthday';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { useAllOrders } from '../orders/useAllOrders';
import { CARD, money, text, TONE, PROCESS, processTone } from '../orders/format';
import AddCustomerModal from './AddCustomerModal';

const HEAD = 'border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]';

export default function CustomerDetailsScreen({ id }: { id: number }) {
  const can = useCan();
  const [editing, setEditing] = useState(false);
  const customer = useCustomer(id);
  const orders = useAllOrders({ customerId: id, sortBy: 'id', sortDirection: 'desc' });
  const companies = useQuery({
    queryKey: ['companies', 'customer', id],
    queryFn: () => companyApi.search({ customerId: id, limit: 100 }),
  });

  const back = <Link href="/customers" className="text-[13px] font-semibold text-[#2F5BEA] hover:underline">Back to customers</Link>;
  if (!customer.data) {
    return (
      <main className="space-y-3 p-3 lg:p-4">
        <div className={`${CARD} space-y-3 p-8 text-center text-[13px] text-[#5B6475]`}>
          <p role="status">{customer.isError ? getApiErrorMessage(customer.error) : 'Loading customer…'}</p>
          {back}
        </div>
      </main>
    );
  }

  const c = customer.data;
  const title = c.title && c.title !== 'OTHER' ? `${text(c.title)} ` : '';
  // Rejected orders are listed below but not counted as money.
  const counted = (orders.data ?? []).filter((o) => o.orderStatus !== 'REJECTED');
  const sum = (key: 'total' | 'amountPaid' | 'balance') => (orders.data ? money(counted.reduce((n, o) => n + o[key], 0)) : '…');
  const details = [
    ['Phone', c.phone ? <a key="p" href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a> : 'None'],
    ['Email', c.email ? <a key="e" href={`mailto:${c.email}`} className="break-all hover:underline">{c.email}</a> : 'None'],
    ['Birthday', c.birthMonth && c.birthDay ? `${c.birthDay} ${monthName(c.birthMonth)}` : 'None'],
  ] as const;
  const totals = [
    ['Orders', orders.data ? counted.length : '…'],
    ['Total ordered', sum('total')],
    ['Paid', sum('amountPaid')],
    ['Balance owed', sum('balance')],
  ] as const;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} space-y-4 p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">{title}{c.fullName}</h1>
          <div className="flex items-center gap-3">
            {back}
            {can('manageCustomers') && <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Edit customer</Button>}
          </div>
        </div>
        <dl className="grid gap-3 text-[13px] sm:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label}><dt className="text-[#8A94A6]">{label}</dt><dd className="font-semibold text-[#14213D]">{value}</dd></div>
          ))}
        </dl>
      </header>

      <dl className={`${CARD} grid grid-cols-2 gap-4 p-5 lg:grid-cols-4`}>
        {totals.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[12px] text-[#5B6475]">{label}</dt>
            <dd className="text-[20px] font-bold tabular-nums text-[#14213D]">{value}</dd>
          </div>
        ))}
      </dl>

      <section className={CARD}>
        <h2 className="p-5 pb-3 text-[16px] font-semibold text-[#14213D]">Orders</h2>
        {orders.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className={HEAD}>
                <tr>{['Order', 'Products', 'Total', 'Balance', 'Payment', 'Progress'].map((h) => <th key={h} className="px-5 py-3 font-bold">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F5]">
                {orders.data.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-3 font-semibold">
                      <Link href={`/orders/${o.id}`} className="text-[#2F5BEA] hover:underline">#{o.id}</Link>
                    </td>
                    <td className="px-5 py-3">{o.items.map((i) => i.productName).join(', ')}</td>
                    <td className="px-5 py-3">{money(o.total)}</td>
                    <td className="px-5 py-3">{money(o.balance)}</td>
                    <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TONE[o.paymentStatus]}`}>{text(o.paymentStatus)}</span></td>
                    <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${processTone(o.orderStatus)}`}>{PROCESS[o.orderStatus]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 pb-5 text-[13px] text-[#8A94A6]">
            {orders.isError ? getApiErrorMessage(orders.error) : orders.isPending ? 'Loading orders…' : 'This customer has no orders yet.'}
          </p>
        )}
      </section>

      <section className={`${CARD} p-5`}>
        <h2 className="text-[16px] font-semibold text-[#14213D]">Companies</h2>
        {companies.data?.content.length ? (
          <ul className="mt-2 divide-y divide-[#EDF0F5] text-[13px]">
            {companies.data.content.map((co) => (
              <li key={co.id} className="py-3">
                <p className="font-semibold text-[#14213D]">{co.name}</p>
                <p className="text-[12px] text-[#5B6475]">{[co.address, co.phone, co.email].filter(Boolean).join(', ')}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[13px] text-[#8A94A6]">
            {companies.isError ? getApiErrorMessage(companies.error) : companies.isPending ? 'Loading companies…' : 'No companies for this customer.'}
          </p>
        )}
      </section>

      {editing && <AddCustomerModal customer={c} onClose={() => setEditing(false)} />}
    </main>
  );
}
