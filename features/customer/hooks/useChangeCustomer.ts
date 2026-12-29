import { useMutation, useQueryClient } from '@tanstack/react-query';
import { customerApi } from '@/shared/api/productionApi';
import type { ApiError } from '@/shared/utils/apiError';
import type { CustomerRequestDTO, CustomerResponseDTO } from '../types';

export const useUpdateCustomer = () => {
  const qc = useQueryClient();
  return useMutation<CustomerResponseDTO, ApiError, { id: number; body: CustomerRequestDTO }>({
    mutationFn: ({ id, body }) => customerApi.update(id, body),
    // Company rows show customer names, so both lists refresh.
    onSuccess: () => Promise.all(['companies', 'customers'].map((key) => qc.invalidateQueries({ queryKey: [key] }))),
  });
};

export const useDeleteCustomer = () => {
  const qc = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id) => customerApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customers'] }),
  });
};
