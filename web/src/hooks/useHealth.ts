import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type { HealthData } from '@caselink/shared';

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const res = await apiClient<HealthData>(API_ROUTES.HEALTH);
      return res.data;
    },
    refetchInterval: 10000,
    retry: 2
  });
}
