import { Check, ClipboardList, Factory, Package, Truck, Wallet } from 'lucide-react';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { CARD, reached } from './format';

const STAGES = [
  ['Payment', 'PAYMENT_ACCEPTED', Wallet],
  ['Work order', 'WORK_ORDER_ISSUED', ClipboardList],
  ['Materials', 'MATERIALS_PURCHASED', Package],
  ['Production', 'PRODUCTION_COMPLETED', Factory],
  ['Delivery', 'PRODUCTS_DELIVERED', Truck],
] as const;

/** The order's route through the factory: a stage is ticked once it is finished. */
export default function OrderProgress({ order }: { order: ProductionOrderResponseDTO }) {
  const current = STAGES.findIndex(([, step]) => !reached(order.orderStatus, step));
  const completed = STAGES.filter(([, step]) => reached(order.orderStatus, step)).length;

  return (
    <section className={`${CARD} p-5`}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-[14px] font-bold text-[#14213D]">Order progress</h2>
        <span className="rounded-full bg-[#F2F5FF] px-3 py-1 text-[11px] font-semibold text-[#2F5BEA]">
          {completed} of {STAGES.length} complete
        </span>
      </div>
      <div className="overflow-x-auto">
        <ol aria-label="Order progress" className="flex min-w-[520px] py-1">
          {STAGES.map(([label, step, Icon], i) => {
            const done = reached(order.orderStatus, step);
            const active = i === current && order.orderStatus !== 'REJECTED';
            const next = STAGES[i + 1];
            const linked = next && reached(order.orderStatus, next[1]);

            return (
              <li key={step} aria-current={active ? 'step' : undefined} className="relative flex flex-1 flex-col items-center text-center">
                {next && (
                  <span aria-hidden className={`absolute left-[calc(50%+28px)] top-[19px] h-0.5 w-[calc(100%-56px)] rounded-full ${linked ? 'bg-[#2F5BEA]' : done ? 'bg-gradient-to-r from-[#2F5BEA] to-[#E6E9F0]' : 'bg-[#E6E9F0]'}`} />
                )}
                <span className={`flex h-10 w-10 items-center justify-center rounded-full transition ${done
                  ? 'bg-gradient-to-br from-[#4C74F5] to-[#2446C7] text-white shadow-md shadow-[#2F5BEA]/25'
                  : active
                    ? 'border-2 border-[#2F5BEA] bg-white text-[#2F5BEA] ring-4 ring-[#2F5BEA]/10'
                    : 'border border-[#E6E9F0] bg-[#F8F9FA] text-[#98A2B3]'}`}>
                  {done ? <Check size={18} strokeWidth={3} /> : <Icon size={17} />}
                </span>
                <p className={`mt-3 text-[12px] font-bold ${done || active ? 'text-[#14213D]' : 'text-[#98A2B3]'}`}>{label}</p>
                <p className={`mt-0.5 text-[11px] ${done ? 'text-[#067647]' : active ? 'text-[#2F5BEA]' : 'text-[#98A2B3]'}`}>
                  {done ? 'Completed' : active ? 'Next step' : 'Pending'}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}