export const API_ROUTES = {
  HEALTH: '/api/health',
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    ME: '/api/auth/me'
  },
  INSTITUTIONS: {
    LIST: '/api/institutions',
    DETAIL: (id: string) => `/api/institutions/${id}`,
    TIMELINE: (id: string) => `/api/institutions/${id}/timeline`,
    RESOLVE: '/api/institutions/resolve'
  },
  CASES: {
    LIST: '/api/cases',
    DETAIL: (id: string) => `/api/cases/${id}`,
    CREATE: '/api/cases',
    UPDATE_STATUS: (id: string) => `/api/cases/${id}/status`,
    TRANSFER: (id: string) => `/api/cases/${id}/transfer`,
    ACTIONS: (id: string) => `/api/cases/${id}/actions`,
    ACTIONS_PREVIEW: (id: string) => `/api/cases/${id}/actions/preview`
  },
  RELATIONSHIPS: {
    LIST: '/api/relationships',
    DETAIL: (id: string) => `/api/relationships/${id}`,
    REVIEW: (id: string) => `/api/relationships/${id}/review`
  },
  COORDINATION: {
    TASKS: '/api/coordination/tasks',
    DETAIL: (id: string) => `/api/coordination/tasks/${id}`,
    UPDATE_STATUS: (id: string) => `/api/coordination/tasks/${id}/status`
  },
  EVIDENCE: {
    LIST: '/api/evidence',
    DETAIL: (id: string) => `/api/evidence/${id}`
  },
  AUDIT: {
    EVENTS: '/api/audit/events',
    VERIFY: '/api/audit/verify',
    TAMPER_TEST: '/api/audit/tamper-test'
  },
  DASHBOARD: {
    WORKLIST: '/api/dashboard/worklist',
    STATS: '/api/dashboard/stats',
    REPORTS: '/api/dashboard/reports'
  }
} as const;
