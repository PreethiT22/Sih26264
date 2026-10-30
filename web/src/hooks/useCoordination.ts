import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type {
  CoordinationTask,
  CoordinationTaskListResponse,
  CreateCoordinationTask
} from '@caselink/shared';

export function useCoordinationTasks(params?: { status?: string; bureau?: string; page?: number }) {
  return useQuery({
    queryKey: ['coordination-tasks', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      if (params?.status) sp.set('status', params.status);
      if (params?.bureau) sp.set('bureau', params.bureau);
      if (params?.page) sp.set('page', String(params.page));

      const url = `${API_ROUTES.COORDINATION.TASKS}?${sp.toString()}`;
      const res = await apiClient<CoordinationTaskListResponse['data']>(url);
      return res.data;
    }
  });
}

export function useCreateCoordinationTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateCoordinationTask) => {
      const res = await apiClient<CoordinationTask>(API_ROUTES.COORDINATION.TASKS, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coordination-tasks'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });
}

export function useUpdateTaskStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { status: string; outcomeSummary?: string }) => {
      const res = await apiClient<CoordinationTask>(API_ROUTES.COORDINATION.UPDATE_STATUS(id), {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coordination-tasks'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });
}
