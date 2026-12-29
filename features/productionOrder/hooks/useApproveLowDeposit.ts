import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productionOrderApi } from '@/shared/api/productionApi';
import type { ApiError } from '@/shared/utils/apiError';
import type { ProductionOrderResponseDTO } from '../types';

export const useApproveLowDeposit = () => {
  const qc = useQueryClient();
  return useMutation<ProductionOrderResponseDTO, ApiError, number>({
    mutationFn: (id) => productionOrderApi.approveLowDeposit(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['production-orders'] }),
  });
};
