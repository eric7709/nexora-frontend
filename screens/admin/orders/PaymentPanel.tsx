'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import Link from 'next/link';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { CARD, TONE, money, text } from './format';
import OrderPayments from './OrderPayments';

export default function PaymentPanel({ order }: { order: ProductionOrderResponseDTO }) {
  const can = useCan();
  const paidShare = order.total > 0 ? Math.min(100, (order.amountPaid / order.total) * 100) : 0;

  return (
    <aside className={`${CARD} space-y-4 p-5`}>
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-bold text-[#14213D]">Payment</h2>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TONE[order.paymentStatus]}`}>{text(order.paymentStatus)}</span>
      </div>
      <div>
        <p className="text-[26px] font-bold text-[#14213D]">{money(order.balance)}</p>
        <p className="text-[12px] text-[#667085]">left to pay</p>
        <div role="progressbar" aria-label="Share paid" aria-valuenow={Math.round(paidShare)} aria-valuemin={0} aria-valuemax={100}
          className="mt-3 h-2 overflow-hidden rounded-full bg-[#EEF1F7]">
          <div className="h-full bg-[#12B76A]" style={{ width: `${paidShare}%` }} />
        </div>
        <p className="mt-2 text-[12px] text-[#667085]">{money(order.amountPaid)} paid of {money(order.total)}</p>
      </div>
      <OrderPayments orderId={order.id} />
      {can('recordPayment') && order.balance > 0 && order.orderStatus !== 'REJECTED' && (
        <Link href={`/payments/${order.id}`} className="block rounded-xl bg-[#2F5BEA] py-2.5 text-center text-[13px] font-semibold text-white hover:bg-[#244BD0]">
          Make a payment
        </Link>
      )}
    </aside>
  );
}
