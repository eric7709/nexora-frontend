import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import type { ApiError } from '@/shared/utils/apiError';
import type { PageResponse } from '@/features/common/types';

export const FUND_TYPES = { AIRTIME: 'Airtime', REFUND: 'Refund', TRANSPORT: 'Transport', SUPPLIES: 'Supplies', OTHER: 'Other' };
export const FUND_STATUSES = { PENDING: 'Waiting', PAID: 'Paid', REJECTED: 'Rejected' };
export type FundType = keyof typeof FUND_TYPES;
export type FundStatus = keyof typeof FUND_STATUSES;

export interface FundRequest {
  id: number; requesterId: number; requesterName: string; type: FundType; amount: number; description: string;
  reference: string | null; proofUrl: string | null; status: FundStatus; paidAmount: number | null;
  receiptUrl: string | null; rejectionReason: string | null; respondedBy: string | null; createdAt: string;
}

export interface FundSearch {
  page: number; limit: number; search?: string; type?: FundType; status?: FundStatus; fromDate?: string; toDate?: string;
}

export const useFundRequests = (params: FundSearch, enabled = true) =>
  useQuery<PageResponse<FundRequest>, ApiError>({
    queryKey: ['fund-requests', params],
    queryFn: () => axios.get<PageResponse<FundRequest>>('/api/fund-requests', { params }).then((r) => r.data),
    placeholderData: keepPreviousData,
    enabled,
  });

const useRefresh = () => {
  const client = useQueryClient();
  return () => Promise.all(['fund-requests', 'payments', 'notifications'].map((key) => client.invalidateQueries({ queryKey: [key] })));
};

export const useCreateFundRequest = () => {
  const refresh = useRefresh();
  return useMutation<FundRequest, ApiError, { type: FundType; amount: number; description: string; reference?: string; proofUrl?: string }>({
    mutationFn: (body) => axios.post<FundRequest>('/api/fund-requests', body).then((r) => r.data),
    onSuccess: refresh,
  });
};

export const useRespondFundRequest = () => {
  const refresh = useRefresh();
  return useMutation<FundRequest, ApiError, { id: number; approve: boolean; amount?: number; receiptUrl?: string; reason?: string }>({
    mutationFn: ({ id, ...body }) => axios.patch<FundRequest>(`/api/fund-requests/${id}/respond`, body).then((r) => r.data),
    onSuccess: refresh,
  });
};
