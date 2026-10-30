import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type {
  Case,
  CaseListResponse,
  CreateCaseRequest,
  CaseTransferRequest,
  AddActionRequest,
  ActionPreviewRequest,
  ActionPreviewResponse
} from '@caselink/shared';

export function useCases(params?: {
  search?: string;
  bureau?: string;
  status?: string;
  category?: string;
  priority?: string;
  institutionId?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ['cases', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      if (params?.search) sp.set('search', params.search);
      if (params?.bureau) sp.set('bureau', params.bureau);
      if (params?.status) sp.set('status', params.status);
      if (params?.category) sp.set('category', params.category);
      if (params?.priority) sp.set('priority', params.priority);
      if (params?.institutionId) sp.set('institutionId', params.institutionId);
      if (params?.page) sp.set('page', String(params.page));

      const url = `${API_ROUTES.CASES.LIST}?${sp.toString()}`;
      const res = await apiClient<CaseListResponse['data']>(url);
      return res.data;
    }
  });
}

export function useCaseDetail(id?: string) {
  return useQuery({
    queryKey: ['case', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await apiClient<Case>(API_ROUTES.CASES.DETAIL(id));
      return res.data;
    },
    enabled: !!id
  });
}

export function useCreateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateCaseRequest) => {
      const res = await apiClient<Case>(API_ROUTES.CASES.CREATE, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cases'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['institutions'] });
    }
  });
}

export function useUpdateCaseStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (status: string) => {
      const res = await apiClient<Case>(API_ROUTES.CASES.UPDATE_STATUS(id), {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['case', id] });
      qc.invalidateQueries({ queryKey: ['cases'] });
    }
  });
}

export function useTransferCase(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CaseTransferRequest) => {
      const res = await apiClient<Case>(API_ROUTES.CASES.TRANSFER(id), {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['case', id] });
      qc.invalidateQueries({ queryKey: ['cases'] });
    }
  });
}

export function useActionPreview(id: string) {
  return useMutation({
    mutationFn: async (payload: ActionPreviewRequest) => {
      const res = await apiClient<ActionPreviewResponse['data']>(API_ROUTES.CASES.ACTIONS_PREVIEW(id), {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    }
  });
}

export function useAddAction(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AddActionRequest) => {
      const res = await apiClient<Case>(API_ROUTES.CASES.ACTIONS(id), {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['case', id] });
      qc.invalidateQueries({ queryKey: ['cases'] });
      qc.invalidateQueries({ queryKey: ['institution-timeline'] });
    }
  });
}
