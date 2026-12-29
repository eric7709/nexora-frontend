import { useQuery } from '@tanstack/react-query';
import { useMaterialRequests } from '@/features/money';
import { useFundRequests } from '@/features/fundRequest';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import type { OrderStatus } from '@/features/enums/types';
import axios from '@/shared/utils/axiosInstance';

// The order statuses that are waiting for action on each page.
const WAITING: Record<string, OrderStatus[]> = {
  '/orders': ['ORDER_RECEIVED'],
  '/work-orders': ['PAYMENT_ACCEPTED'],
  '/batches': ['WORK_ORDER_ISSUED'],
  '/bom': ['BATCHES_CREATED', 'BOM_PREPARED'],
  '/funds': ['BOM_SENT_TO_ACCOUNTANT'],
  '/materials': ['PAYMENT_DISBURSED'],
  '/productions': ['MATERIALS_PURCHASED'],
};
export function useSidebarCounts(): Record<string, number> {
  const totals = useQuery({
    // Same key prefix as the order lists, so saving an order refreshes the counts.
    queryKey: ['production-orders', 'counts'],
    queryFn: () => axios.get<Partial<Record<OrderStatus, number>>>('/api/order-counts').then((r) => r.data),
    refetchInterval: 60_000,
  }).data ?? {};
  const counts = Object.fromEntries(Object.entries(WAITING).map(([href, statuses]) =>
    [href, statuses.reduce((sum, s) => sum + (totals[s] ?? 0), 0)]));
  const requests = useMaterialRequests().data ?? [];
  counts['/funds'] += requests.filter((r) => r.status === 'PENDING').length;
  counts['/materials'] += requests.filter((r) => r.status === 'PAID' && !r.purchasedAt).length;
  // Only the people who answer requests get a badge for them.
  const role = useCurrentStaff().data?.role;
  const waiting = useFundRequests({ page: 1, limit: 1, status: 'PENDING' }, role === 'MD' || role === 'ACCOUNTANT');
  counts['/fund-requests'] = waiting.data?.totalElements ?? 0;
  return counts;
}
