import { ApiResponse } from '../types';
import { getApiUrl } from './config';
import { captureAdminSession, expireAdminSession, isCurrentAdminSession, type AdminSession } from './adminSession';
import { getPublicSnapshot, selectSnapshot, snapshotEnabled, snapshotEndpoint } from './publicSnapshot';

class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiService {
  private getHeaders(token: string | null) {
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }

  private async handleResponse<T>(response: Response, session: AdminSession): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');

    if (!response.ok) {
      let errorMessage = 'An error occurred';
      let errorData;

      if (isJson) {
        try {
          errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText;
        }
      } else {
        errorMessage = await response.text();
      }

      // Special handling for authentication errors
      if (response.status === 401) {
        expireAdminSession(session);
      }

      throw new ApiError(errorMessage, response.status, errorData);
    }

    if (!isJson) {
      const text = await response.text();
      return { data: text as unknown as T };
    }

    const data = await response.json();
    return { data };
  }

  // Bound the full request (including reading the body). Only GETs retry.
  private async attempt<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: unknown,
    session = captureAdminSession(),
  ): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeoutMs = method === 'GET' ? 15_000 : endpoint.endsWith('/run') ? 60_000 : 30_000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(getApiUrl(endpoint), {
        method,
        headers: this.getHeaders(session.token),
        signal: controller.signal,
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      });
      if (method === 'DELETE' && response.status === 401) {
        expireAdminSession(session);
        return { error: 'Authentication expired', status: 401 };
      }
      const result = await this.handleResponse<T>(response, session);
      const revision = Number(response.headers.get('X-Saved-Revision'));
      if (method !== 'GET' && Number.isSafeInteger(revision) && revision > 0 && 'data' in result) {
        window.dispatchEvent(new CustomEvent('portfolio:saved', { detail: revision }));
      }
      return result;
    } catch (error) {
      if (controller.signal.aborted) {
        return { error: method === 'GET' ? 'Request timed out. Please try again.' : 'Request timed out. Check whether the operation succeeded before retrying.', status: 408 };
      }
      if (error instanceof ApiError) {
        return { error: error.message, status: error.statusCode || 500 };
      }
      return {
        error: error instanceof Error ? error.message : 'Unknown error',
        status: error instanceof TypeError ? 503 : 500
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    if (snapshotEnabled && !localStorage.getItem('adminToken') && snapshotEndpoint(endpoint)) {
      const snapshot = await getPublicSnapshot();
      if (snapshot) {
        const data = selectSnapshot(snapshot, endpoint);
        if (data === null && endpoint.startsWith('/learning/plans/')) return { error: 'Learning plan not found', status: 404 };
        if (data !== undefined) return { data: data as T };
      }
    }
    return this.getLive<T>(endpoint);
  }

  async getLive<T>(endpoint: string): Promise<ApiResponse<T>> {
    const session = captureAdminSession();
    const result = await this.attempt<T>(endpoint, 'GET', undefined, session);
    if ('error' in result && [408, 500, 502, 503, 504].includes(result.status)) {
      await new Promise<void>((resolve) => setTimeout(resolve, 500));
      if (!isCurrentAdminSession(session)) return result;
      return this.attempt<T>(endpoint, 'GET', undefined, session);
    }
    return result;
  }

  post<T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> {
    return this.attempt<T>(endpoint, 'POST', body);
  }

  put<T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> {
    return this.attempt<T>(endpoint, 'PUT', body);
  }

  delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.attempt<T>(endpoint, 'DELETE');
  }

  // Helper method to check if an error response indicates an authentication error
  isAuthError(response: ApiResponse<any>): boolean {
    return 'status' in response && response.status === 401;
  }
}

export const api = new ApiService();
