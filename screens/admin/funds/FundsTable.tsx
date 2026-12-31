import { useRouter } from 'next/navigation';
import Button from '@/shared/ui/Button';
import { useCan } from '@/features/auth/hooks/useCan';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { money, text, ACTION_WIDTH } from '../orders/format';
import CustomerLink from '@/shared/ui/CustomerLink';

export interface FundRow {
  order: ProductionOrderResponseDTO;
  product: string;
  quantity: number;
  amount?: number;
  bomDate?: string;
  pendingExtras: number;
}

export default function FundsTable({ rows }: { rows: FundRow[] }) {
  const router = useRouter();
  const can = useCan();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-[13px]">
        <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
          <tr>
            {['Order', 'Product', 'Customer', 'Quantity', 'Amount required', 'Order total', 'Status', ''].map((h) => (
              <th key={h} className="px-4 py-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDF0F5]">
          {rows.map(({ order, quantity, amount, pendingExtras }) => {
            const waiting = order.orderStatus === 'BOM_SENT_TO_ACCOUNTANT';
            return (
              <tr key={order.id} role="link" tabIndex={0} aria-label={`Open fund details for order ${order.id}`}
                onClick={() => router.push(`/funds/${order.id}`)}
                onKeyDown={(event) => {
                  // Keys pressed on the Respond button belong to the button.
                  if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    router.push(`/funds/${order.id}`);
                  }
                }}
                className="cursor-pointer hover:bg-[#F8F9FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#315EE8]">
                <td className="px-4 py-3 font-semibold text-[#14213D]">#{order.id}</td>
                <td className="px-4 py-3">
                  {order.items.map((item) => (
                    <p key={item.id} className="font-semibold text-[#14213D]">
                      {item.productName}
                    </p>
                  ))}
                </td>
                <td className="px-4 py-3"><CustomerLink id={order.customerId}>{order.customerName}</CustomerLink></td>
                <td className="px-4 py-3">{quantity.toLocaleString('en-NG')}</td>
                <td className="px-4 py-3 font-semibold">{amount === undefined ? '…' : money(amount)}</td>
                <td className="px-4 py-3">{money(order.total)}</td>
                <td className="px-4 py-3 text-[12px] text-[#5B6475]">{waiting ? 'Awaiting funds' : order.orderStatus === 'BOM_PREPARED' && order.fundRejectionReason
                  ? <span className="font-bold text-[#B42318]">Rejected</span> : text(order.orderStatus)}
                  {pendingExtras > 0 && (
                    <span className="mt-1 block font-bold text-[#B54708]">{pendingExtras} extra {pendingExtras === 1 ? 'request' : 'requests'} awaiting funds</span>
                  )}</td>
                <td className="px-4 py-3 text-right">
                  {can('releaseFunds') && (waiting || pendingExtras > 0) && (
                    <Button size="sm" className={ACTION_WIDTH} onClick={(event) => { event.stopPropagation(); router.push(`/funds/${order.id}`); }}>Respond</Button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
