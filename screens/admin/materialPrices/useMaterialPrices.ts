import { useQuery } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';

export type MaterialPrice = { id: number; name: string; unit: string; unitCost: number };

export const useMaterialPrices = () => useQuery<MaterialPrice[]>({
  queryKey: ['material-prices'],
  queryFn: () => axios.get<MaterialPrice[]>('/api/material-prices').then((r) => r.data),
});
