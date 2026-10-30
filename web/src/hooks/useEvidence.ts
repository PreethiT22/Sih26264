import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type { EvidenceRecord, EvidenceListResponse } from '@caselink/shared';

export function useEvidence(params?: {
  institutionId?: string;
  documentType?: string;
  bureau?: string;
  status?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ['evidence', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      if (params?.institutionId) sp.set('institutionId', params.institutionId);
      if (params?.documentType) sp.set('documentType', params.documentType);
      if (params?.bureau) sp.set('bureau', params.bureau);
      if (params?.status) sp.set('status', params.status);
      if (params?.page) sp.set('page', String(params.page));

      const url = `${API_ROUTES.EVIDENCE.LIST}?${sp.toString()}`;
      const res = await apiClient<EvidenceListResponse['data']>(url);
      return res.data;
    }
  });
}

export function useEvidenceDetail(id?: string) {
  return useQuery({
    queryKey: ['evidence-detail', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await apiClient<EvidenceRecord>(API_ROUTES.EVIDENCE.DETAIL(id));
      return res.data;
    },
    enabled: !!id
  });
}
