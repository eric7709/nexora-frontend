import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '@/shared/api/productionApi';
import type { ApiError } from '@/shared/utils/apiError';
import type { CategoryRequestDTO, CategoryResponseDTO } from '../types';

export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation<CategoryResponseDTO, ApiError, { id: number; body: CategoryRequestDTO }>({
    mutationFn: ({ id, body }) => categoryApi.update(id, body),
    // Product rows show category names, so both lists refresh.
    onSuccess: () => Promise.all(['products', 'categories'].map((key) => qc.invalidateQueries({ queryKey: [key] }))),
  });
};

export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id) => categoryApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
};
