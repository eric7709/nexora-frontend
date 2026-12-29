import { Check } from 'lucide-react';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { CARD, reached } from './format';

const STAGES = [
  ['Payment', 'PAYMENT_ACCEPTED'],
  ['Work order', 'WORK_ORDER_ISSUED'],
  ['Materials', 'MATERIALS_PURCHASED'],
  ['Production', 'PRODUCTION_COMPLETED'],
  ['Delivery', 'PRODUCTS_DELIVERED'],
] as const;

/** The order's route through the factory: a stage is ticked once it is finished. */
export default function OrderProgress({ order }: { order: ProductionOrderResponseDTO }) {
  const current = STAGES.findIndex(([, step]) => !reached(order.orderStatus, step));
  return (
    <ol aria-label="Order progress" className={`${CARD} flex overflow-x-auto p-4`}>
      {STAGES.map(([label, step], i) => {
        const done = reached(order.orderStatus, step);
        const active = i === current && order.orderStatus !== 'REJECTED';
        return (
          <li key={step} aria-current={active ? 'step' : undefined} className="min-w-[96px] flex-1">
            <div className={`h-1 ${done ? 'bg-[#2F5BEA]' : active ? 'bg-[#B7C6F8]' : 'bg-[#E9ECF2]'} ${i === 0 ? 'rounded-l-full' : ''} ${i === STAGES.length - 1 ? 'rounded-r-full' : ''}`} />
            <p className={`mt-2 flex items-center gap-1.5 text-[12px] font-semibold ${done || active ? 'text-[#14213D]' : 'text-[#98A2B3]'}`}>
              {done && <Check size={13} className="text-[#2F5BEA]" />}
              {label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
