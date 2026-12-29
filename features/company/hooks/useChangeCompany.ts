import { useMutation, useQueryClient } from '@tanstack/react-query';
import { companyApi } from '@/shared/api/productionApi';
import type { ApiError } from '@/shared/utils/apiError';
import type { CompanyRequestDTO, CompanyResponseDTO } from '../types';

export const useUpdateCompany = () => {
  const qc = useQueryClient();
  return useMutation<CompanyResponseDTO, ApiError, { id: number; body: CompanyRequestDTO }>({
    mutationFn: ({ id, body }) => companyApi.update(id, body),
    // Product rows show company names, so both lists refresh.
    onSuccess: () => Promise.all(['products', 'companies'].map((key) => qc.invalidateQueries({ queryKey: [key] }))),
  });
};

export const useDeleteCompany = () => {
  const qc = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id) => companyApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companies'] }),
  });
};
