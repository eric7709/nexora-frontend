import type { ReactNode } from 'react';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { money } from './format';
import CustomerLink from '@/shared/ui/CustomerLink';

const LABEL = 'text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

/** What an order is for: product names as the title, then customer, quantity. */
export default function OrderBrief({ order, heading, action, children, showPaymentSummary = true }: {
  order: ProductionOrderResponseDTO;
  /** Says what the page is for, e.g. "Materials for". */
  heading: string;
  /** Button shown at the top right, beside the title. */
  action?: ReactNode;
  children?: ReactNode;
  showPaymentSummary?: boolean;
}) {
  const products = [...new Set(order.items.map((i) => i.productName))].join(', ');

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h1 className="min-w-0 text-[22px] font-extrabold tracking-tight text-[#14213D]">{heading} {products}</h1>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <p className="mt-2 text-[13px] text-[#5B6475]">
        Customer: <span className="font-semibold text-[#14213D]"><CustomerLink id={order.customerId}>{order.customerName}</CustomerLink></span>
      </p>
      {children}
      <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[660px] text-left text-[13px]">
        <thead className="border-b border-[#EDF0F5]">
          <tr>
            <th className={`${LABEL} py-2 pr-3`}>Product</th>
            <th className={`${LABEL} py-2 text-right`}>Quantity</th>
            <th className={`${LABEL} py-2 text-right`}>Price per unit</th>
            <th className={`${LABEL} py-2 text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDF0F5]">
          {order.items.map((item) => (
            <tr key={item.id}>
              <td className="py-2 pr-3 font-semibold text-[#14213D]">{item.productName}</td>
              <td className="py-2 text-right font-semibold text-[#14213D]">{item.quantity.toLocaleString('en-NG')}</td>
              <td className="py-2 text-right text-[#5B6475]">{money(item.pricePerUnit)}</td>
              <td className="py-2 text-right font-semibold text-[#14213D]">{money(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t border-[#EDF0F5] text-right">
          <tr>
            <th colSpan={3} className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#8A94A6]">Order total</th>
            <td className="py-2 font-extrabold text-[#14213D]">{money(order.total)}</td>
          </tr>
        </tfoot>
      </table>
      </div>
      {showPaymentSummary && (
        <section aria-label="Order payment summary" className="-mx-5 -mb-5 mt-4 border-t border-[#EDF0F5] px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          {[
            ['Paid', money(order.amountPaid)],
            ['Balance', money(order.balance)],
            ['Delivery', money(order.deliveryFee)],
          ].map(([label, amount]) => (
            <div key={label} className="flex min-w-0 flex-1 flex-col items-center text-center">
              <span className="text-[11px] font-medium text-[#8A94A6]">{label}</span>
              <span className="mt-1 text-[12px] font-bold text-[#14213D]">{amount}</span>
            </div>
          ))}
        </div>
        </section>
      )}
    </div>
  );
}
