'use client';
import { CheckCircle2, Wallet } from 'lucide-react';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { CARD, TONE, money, text } from './format';
import OrderPayments from './OrderPayments';

export default function PaymentPanel({ order }: { order: ProductionOrderResponseDTO }) {
  const paidShare = order.total > 0 ? Math.min(100, (order.amountPaid / order.total) * 100) : 0;
  const settled = order.total > 0 && order.balance <= 0;

  return (
    <aside className={`${CARD} overflow-hidden p-5`}>
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-bold text-[#14213D]">Payment</h2>
        <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${TONE[order.paymentStatus]}`}>{text(order.paymentStatus)}</span>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#14213D] via-[#1D3270] to-[#2F5BEA] p-5 text-white shadow-lg shadow-[#2F5BEA]/20">
        <span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/70">
            {settled ? <CheckCircle2 size={14} /> : <Wallet size={14} />}
            {settled ? 'Fully paid' : 'Left to pay'}
          </p>
          <p className="mt-2 break-words text-[30px] font-extrabold tracking-tight tabular-nums">{money(order.balance)}</p>

          <div role="progressbar" aria-label="Share paid" aria-valuenow={Math.round(paidShare)} aria-valuemin={0} aria-valuemax={100}
            className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-[#32D583] to-[#A6F4C5] transition-all duration-700" style={{ width: `${paidShare}%` }} />
          </div>
          <p className="mt-2 text-right text-[11px] font-semibold text-white/80">{Math.floor(paidShare)}% paid</p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3">
        {[
          ['Paid', money(order.amountPaid), 'text-[#067647]'],
          ['Order total', money(order.total), 'text-[#14213D]'],
        ].map(([label, value, color]) => (
          <div key={label} className="rounded-xl border border-[#EDF0F5] bg-[#F8F9FC] p-3">
            <dt className="text-[11px] text-[#8A94A6]">{label}</dt>
            <dd className={`mt-1 break-words text-[14px] font-bold tabular-nums ${color}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 border-t border-[#EDF0F5] pt-4">
        <OrderPayments orderId={order.id} />
      </div>
    </aside>
  );
}