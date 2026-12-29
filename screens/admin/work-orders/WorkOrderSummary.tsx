import Link from 'next/link';
import type { WorkOrderResponse } from '@/features/workOrder/types';
import { CARD } from '../orders/format';
import { day } from './format';

export default function WorkOrderSummary({ workOrder, products }: { workOrder: WorkOrderResponse; products?: string }) {
  const figures = [
    ['Order', (
      <Link key="order" href={`/orders/${workOrder.productionOrderId}`} className="text-[#2F5BEA] hover:underline">
        #{workOrder.productionOrderId}
      </Link>
    )],
    ['Products', products ?? '…'],
    ['Start date', day(workOrder.startDate)],
    ['End date', day(workOrder.endDate)],
  ] as const;

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {figures.map(([label, value]) => (
        <div key={label} className={`${CARD} p-4`}>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">{label}</dt>
          <dd className="mt-1 text-[16px] font-bold text-[#14213D]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
