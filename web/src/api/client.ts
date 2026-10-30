export interface ApiClientError {
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
  status?: number;
}

export class ApiError extends Error {
  public code: string;
  public details?: unknown;
  public requestId?: string;
  public status?: number;

  constructor(error: ApiClientError) {
    super(error.message);
    this.name = 'ApiError';
    this.code = error.code;
    this.details = error.details;
    this.requestId = error.requestId;
    this.status = error.status;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T; requestId: string; meta?: Record<string, unknown> }> {
  const url = endpoint.startsWith('http') ? endpoint : endpoint;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  });

  const requestId = response.headers.get('X-Request-Id') || 'unknown';

  let body: any;
  try {
    body = await response.json();
  } catch (err) {
    throw new ApiError({
      code: 'INVALID_JSON_RESPONSE',
      message: 'The server returned an unparseable response.',
      requestId,
      status: response.status
    });
  }

  if (!response.ok || body.success === false) {
    const errPayload = body.error || {};
    throw new ApiError({
      code: errPayload.code || 'HTTP_ERROR',
      message: errPayload.message || response.statusText || 'Unknown error occurred',
      details: errPayload.details,
      requestId: body.requestId || requestId,
      status: response.status
    });
  }

  return {
    data: body.data as T,
    requestId: body.requestId || requestId,
    meta: body.meta
  };
}
