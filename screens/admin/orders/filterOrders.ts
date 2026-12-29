import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import type { OrderFilters } from './useOrderFilters';

export const quantityOf = (order: ProductionOrderResponseDTO) => order.items.reduce((sum, i) => sum + i.quantity, 0);

/** The backend handles search (product or customer). Ranges are inclusive and applied here. */
export function filterOrders(orders: ProductionOrderResponseDTO[], f: OrderFilters['f'], needed: Map<number, number>) {
  const within = (value: number | undefined, min: string, max: string) =>
    (!min && !max) || (value !== undefined && (!min || value >= Number(min)) && (!max || value <= Number(max)));
  return orders.filter((o) =>
    (!f.md || o.mdCustomer === (f.md === 'yes')) &&
    within(quantityOf(o), f.minQuantity, f.maxQuantity) &&
    within(o.total, f.minTotal, f.maxTotal) &&
    within(needed.get(o.id), f.minRequired, f.maxRequired) &&
    (!f.fromDate || (!!o.productionStartDate && o.productionStartDate >= f.fromDate)) &&
    (!f.toDate || (!!o.productionEndDate && o.productionEndDate <= f.toDate)));
}
