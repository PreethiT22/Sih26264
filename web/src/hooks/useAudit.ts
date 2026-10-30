import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type {
  AuditEventListResponse,
  AuditVerifyResponse
} from '@caselink/shared';

export function useAuditEvents(page = 1) {
  return useQuery({
    queryKey: ['audit-events', page],
    queryFn: async () => {
      const url = `${API_ROUTES.AUDIT.EVENTS}?page=${page}`;
      const res = await apiClient<AuditEventListResponse['data']>(url);
      return res.data;
    }
  });
}

export function useVerifyAudit() {
  return useMutation({
    mutationFn: async () => {
      const res = await apiClient<AuditVerifyResponse['data']>(API_ROUTES.AUDIT.VERIFY, {
        method: 'POST'
      });
      return res.data;
    }
  });
}

export function useTamperTest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await apiClient<{
        message: string;
        tamperedEventId: string;
        verificationResult: any;
      }>(API_ROUTES.AUDIT.TAMPER_TEST, {
        method: 'POST'
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['audit-events'] });
    }
  });
}
