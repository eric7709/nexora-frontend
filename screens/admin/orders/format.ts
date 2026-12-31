import type { OrderStatus } from '@/features/enums/types';

export const CARD = 'rounded-xl border border-[#EDF0F5] bg-white shadow-[0_1px_2px_rgb(20_34_62/.025),0_8px_26px_rgb(20_34_62/.045)]';
export const money = (n: number) => `₦${n.toLocaleString('en-NG')}`;
export const text = (s: string) => (s[0] + s.slice(1).toLowerCase()).replace(/_/g, ' ');
export const TONE: Record<string, string> = {
  PAID: 'bg-[#ECFDF3] text-[#067647]',
  PART_PAYMENT: 'bg-[#FFFAEB] text-[#B54708]',
  PENDING: 'bg-[#FEF3F2] text-[#B42318]',
};

export const PROCESS: Record<OrderStatus, string> = {
  REJECTED: 'Rejected',
  ORDER_RECEIVED: 'Order received',
  PAYMENT_ACCEPTED: 'Payment accepted',
  WORK_ORDER_ISSUED: 'Work order issued',
  BATCHES_CREATED: 'Batches created',
  BOM_PREPARED: 'BOM prepared',
  BOM_SENT_TO_ACCOUNTANT: 'BOM sent to accountant',
  PAYMENT_DISBURSED: 'Payment disbursed',
  MATERIALS_PURCHASED: 'Materials purchased',
  PRODUCTION_STARTED: 'Production started',
  PRODUCTION_COMPLETED: 'Production completed',
  PRODUCTS_DISPATCHED: 'Products dispatched',
  PRODUCTS_PARTIALLY_DELIVERED: 'Products partly delivered',
  PRODUCTS_DELIVERED: 'Products delivered',
};
const STEPS = Object.keys(PROCESS) as OrderStatus[];
/** True once an order is at this step or past it. */
export const reached = (status: OrderStatus, step: OrderStatus) => STEPS.indexOf(status) >= STEPS.indexOf(step);
export const processTone = (p: OrderStatus) =>
  p === 'REJECTED' ? 'bg-[#FEF3F2] text-[#B42318]'
    : p === 'ORDER_RECEIVED' ? 'bg-[#F1F3F9] text-[#5B6475]'
    : p === 'PRODUCTS_DELIVERED' ? 'bg-[#ECFDF3] text-[#067647]'
      : 'bg-[#E8EEFF] text-[#2F5BEA]';
/** Every text button in a table's action column is this wide. */
export const ACTION_WIDTH = 'w-36 whitespace-nowrap';
