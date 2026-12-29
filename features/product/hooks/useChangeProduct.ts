import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '@/shared/api/productionApi';
import type { ApiError } from '@/shared/utils/apiError';
import type { ProductRequestDTO, ProductResponseDTO } from '../types';

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation<ProductResponseDTO, ApiError, { id: number; body: ProductRequestDTO }>({
    mutationFn: ({ id, body }) => productApi.update(id, body),
    // Product rows show category names, so both lists refresh.
    onSuccess: () => Promise.all(['products', 'categories'].map((key) => qc.invalidateQueries({ queryKey: [key] }))),
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id) => productApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};
