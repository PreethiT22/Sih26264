import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type {
  Institution,
  InstitutionListResponse,
  InstitutionResolutionResponse
} from '@caselink/shared';

export function useInstitutions(params?: { search?: string; region?: string; status?: string; page?: number }) {
  return useQuery({
    queryKey: ['institutions', params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.search) searchParams.set('search', params.search);
      if (params?.region) searchParams.set('region', params.region);
      if (params?.status) searchParams.set('status', params.status);
      if (params?.page) searchParams.set('page', String(params.page));

      const url = `${API_ROUTES.INSTITUTIONS.LIST}?${searchParams.toString()}`;
      const res = await apiClient<InstitutionListResponse['data']>(url);
      return res.data;
    }
  });
}

export function useInstitutionDetail(id?: string) {
  return useQuery({
    queryKey: ['institution', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await apiClient<Institution>(API_ROUTES.INSTITUTIONS.DETAIL(id));
      return res.data;
    },
    enabled: !!id
  });
}

export function useInstitutionTimeline(id?: string) {
  return useQuery({
    queryKey: ['institution-timeline', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await apiClient<{
        institutionId: string;
        institutionName: string;
        timeline: any[];
      }>(API_ROUTES.INSTITUTIONS.TIMELINE(id));
      return res.data;
    },
    enabled: !!id
  });
}

export function useResolveInstitution() {
  return useMutation({
    mutationFn: async (payload: { rawName?: string; aicteId?: string; state?: string; city?: string }) => {
      const res = await apiClient<InstitutionResolutionResponse['data']>(API_ROUTES.INSTITUTIONS.RESOLVE, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    }
  });
}
