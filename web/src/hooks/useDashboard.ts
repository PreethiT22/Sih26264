import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type {
  DashboardWorklistResponse,
  DashboardStatsResponse
} from '@caselink/shared';

export function useDashboardWorklist() {
  return useQuery({
    queryKey: ['dashboard', 'worklist'],
    queryFn: async () => {
      const res = await apiClient<DashboardWorklistResponse['data']>(API_ROUTES.DASHBOARD.WORKLIST);
      return res.data;
    },
    refetchInterval: 12000
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const res = await apiClient<DashboardStatsResponse['data']>(API_ROUTES.DASHBOARD.STATS);
      return res.data;
    },
    refetchInterval: 15000
  });
}

export function useReports() {
  return useQuery({
    queryKey: ['dashboard', 'reports'],
    queryFn: async () => {
      const res = await apiClient<{ reports: any[] }>(API_ROUTES.DASHBOARD.REPORTS);
      return res.data;
    }
  });
}
