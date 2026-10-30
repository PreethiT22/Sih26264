import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type {
  RelationshipPair,
  RelationshipListResponse,
  RelationshipReviewRequest,
  Case
} from '@caselink/shared';

export function useRelationships(params?: { status?: string; institutionId?: string; page?: number }) {
  return useQuery({
    queryKey: ['relationships', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      if (params?.status) sp.set('status', params.status);
      if (params?.institutionId) sp.set('institutionId', params.institutionId);
      if (params?.page) sp.set('page', String(params.page));

      const url = `${API_ROUTES.RELATIONSHIPS.LIST}?${sp.toString()}`;
      const res = await apiClient<RelationshipListResponse['data']>(url);
      return res.data;
    }
  });
}

export function useRelationshipDetail(id?: string) {
  return useQuery({
    queryKey: ['relationship', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await apiClient<RelationshipPair & { sourceCase: Case; targetCase: Case }>(
        API_ROUTES.RELATIONSHIPS.DETAIL(id)
      );
      return res.data;
    },
    enabled: !!id
  });
}

export function useReviewRelationship(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RelationshipReviewRequest) => {
      const res = await apiClient<RelationshipPair>(API_ROUTES.RELATIONSHIPS.REVIEW(id), {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['relationships'] });
      qc.invalidateQueries({ queryKey: ['relationship', id] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['cases'] });
    }
  });
}
