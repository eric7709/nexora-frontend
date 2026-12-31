'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePayments } from '@/features/money';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money } from '../orders/format';
import { TYPE_LABELS } from './labels';
import CustomerLink from '@/shared/ui/CustomerLink';

export default function PaymentDetailsScreen({ id }: { id: string }) {
  const payments = usePayments();
  const [broken, setBroken] = useState(false);
  const payment = payments.data?.find((p) => p.id === id);

  if (!payment) {
    return (
      <p className="p-10 text-center text-[13px] text-[#5B6475]">
        {payments.error ? getApiErrorMessage(payments.error) : payments.isFetching ? 'Loading…' : 'Payment not found.'}
      </p>
    );
  }

  const details = [
    ['Type', TYPE_LABELS[payment.type]],
    ['Direction', payment.outgoing || payment.type === 'DISBURSEMENT' ? 'Money out' : 'Money in'],
    ...(payment.orderId ? [['Order', `#${payment.orderId}`]] : []),
    [payment.orderId ? 'Product' : 'Request', payment.productName],
    [payment.orderId ? 'Customer' : 'Staff', payment.customerName],
    ...(payment.courierName ? [['Courier', payment.courierName]] : []),
    ['Date', payment.recordedAt ? new Date(payment.recordedAt).toLocaleString('en-NG') : 'Recorded before payment history'],
    ['Recorded by', payment.recordedBy ?? 'Not recorded'],
  ];

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">{money(payment.amount)}</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">{TYPE_LABELS[payment.type]}{payment.orderId ? <> for order #{payment.orderId}, <CustomerLink id={payment.customerId}>{payment.customerName}</CustomerLink></> : ` to ${payment.customerName}`}</p>
        </div>
        <Link href="/payments" className="text-[13px] font-semibold text-[#2F5BEA] hover:underline">Back to payments</Link>
      </header>
      <dl className={`${CARD} grid gap-4 p-5 text-[13px] sm:grid-cols-2 lg:grid-cols-4`}>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[12px] text-[#8A94A6]">{label}</dt>
            <dd className="mt-1 font-semibold text-[#14213D]">{value}</dd>
          </div>
        ))}
      </dl>
      <section className={`${CARD} p-5`}>
        <h2 className="mb-3 text-[14px] font-bold text-[#14213D]">Receipt</h2>
        {!payment.receiptUrl ? (
          <p className="text-[13px] text-[#5B6475]">No receipt was uploaded for this payment.</p>
        ) : (
          <a href={payment.receiptUrl} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-3">
            {!broken && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={payment.receiptUrl} alt="Payment receipt" onError={() => setBroken(true)}
                className="max-h-[70vh] max-w-full rounded-lg border border-[#E6E9F0] object-contain" />
            )}
            <span className="text-[12px] font-semibold text-[#2F5BEA] hover:underline">
              {broken ? 'The image could not be shown. Open the receipt' : 'Open full size'}
            </span>
          </a>
        )}
      </section>
    </main>
  );
}
