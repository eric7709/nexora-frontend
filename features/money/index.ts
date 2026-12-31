import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import type { ApiError } from '@/shared/utils/apiError';
import type { PageResponse } from '@/features/common/types';

export interface SalesPerson { id: number; fullName: string }
export interface PaymentRow {
  id: string; orderId: number | null; type: 'CUSTOMER' | 'DELIVERY' | 'DISBURSEMENT' | 'FUND_REQUEST'; customerName: string; customerId: number | null; productName: string;
  amount: number; receiptUrl: string | null; recordedBy: string | null; recordedAt: string | null; outgoing: boolean; courierName: string | null;
}
export interface MaterialLine { materialName: string; quantity: number; unit: string; estimatedUnitCost: number }
export interface MaterialRequest {
  id: number; orderId: number; status: 'PENDING' | 'PAID' | 'REJECTED'; items: MaterialLine[]; total: number;
  receiptUrl: string | null; rejectionReason: string | null; createdAt: string; purchasedAt: string | null;
}

const get = <T,>(url: string, params?: object) => axios.get<T>(url, { params }).then((r) => r.data);

export const useSalesStaff = () =>
  useQuery<SalesPerson[], ApiError>({ queryKey: ['staff', 'sales'], queryFn: () => get('/api/staff/sales') });

export const usePayments = () =>
  useQuery<PaymentRow[], ApiError>({ queryKey: ['payments'], queryFn: () => get('/api/payments') });

export const useOrderPayments = (orderId: number) =>
  useQuery<PaymentRow[], ApiError>({ queryKey: ['payments', 'order', orderId], queryFn: () => get(`/api/payments/order/${orderId}`) });

export interface PaymentSearch {
  page: number; limit: number; type?: PaymentRow['type']; search?: string; from?: string; to?: string;
}

export const useSearchPayments = (params: PaymentSearch) =>
  useQuery<PageResponse<PaymentRow>, ApiError>({
    queryKey: ['payments', 'search', params],
    queryFn: () => get('/api/payments/search', params),
    placeholderData: keepPreviousData,
  });

/** Without an order id, returns the requests for every order. */
export const useMaterialRequests = (orderId?: number) =>
  useQuery<MaterialRequest[], ApiError>({
    queryKey: ['material-requests', orderId ?? 'all'],
    queryFn: () => get('/api/material-requests', { orderId }),
  });

export const useCreateMaterialRequest = () => {
  const client = useQueryClient();
  return useMutation<MaterialRequest, ApiError, { productionOrderId: number; items: MaterialLine[] }>({
    mutationFn: (body) => axios.post<MaterialRequest>('/api/material-requests', body).then((r) => r.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ['material-requests'] }),
  });
};

export const useRespondMaterialRequest = () => {
  const client = useQueryClient();
  return useMutation<MaterialRequest, ApiError, { id: number; approve: boolean; receiptUrl?: string; reason?: string }>({
    mutationFn: ({ id, ...body }) => axios.patch<MaterialRequest>(`/api/material-requests/${id}/respond`, body).then((r) => r.data),
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ['material-requests'] }),
      client.invalidateQueries({ queryKey: ['payments'] }),
    ]),
  });
};

export const useMarkRequestPurchased = () => {
  const client = useQueryClient();
  return useMutation<MaterialRequest, ApiError, number>({
    mutationFn: (id) => axios.patch<MaterialRequest>(`/api/material-requests/${id}/purchased`).then((r) => r.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ['material-requests'] }),
  });
};

export const useRecordDeliveryPayment = () => {
  const client = useQueryClient();
  return useMutation<void, ApiError, { orderId: number; outgoing: boolean; amount: number; courierName?: string; receiptUrl?: string }>({
    mutationFn: (body) => axios.post('/api/payments/delivery', body).then(() => undefined),
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ['payments'] }),
      client.invalidateQueries({ queryKey: ['production-orders'] }),
    ]),
  });
};
