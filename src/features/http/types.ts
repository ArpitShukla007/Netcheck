/**
 * HTTP feature-specific types.
 * Extends shared types with HTTP-specific definitions.
 */

import { HttpRequestConfig, HttpResponse, HttpHistoryEntry, HttpMethod, HttpHeader } from '@/types';

/**
 * HTTP request form state.
 */
export interface HttpRequestFormState {
  /** Target URL */
  url: string;
  /** Selected HTTP method */
  method: HttpMethod;
  /** Request headers */
  headers: HttpHeader[];
  /** Request body content */
  body: string;
  /** Request timeout in ms */
  timeout: number;
}

/**
 * Default form state for new HTTP requests.
 */
export const DEFAULT_HTTP_FORM_STATE: HttpRequestFormState = {
  url: '',
  method: 'GET',
  headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
  body: '',
  timeout: 30000,
};

/**
 * HTTP request execution state.
 */
export interface HttpRequestState {
  /** Current form values */
  form: HttpRequestFormState;
  /** Whether a request is in progress */
  isLoading: boolean;
  /** Latest response data */
  response: HttpResponse | null;
  /** Error message if request failed */
  error: string | null;
}

/**
 * Actions for HTTP request state management.
 */
export type HttpRequestAction =
  | { type: 'SET_URL'; payload: string }
  | { type: 'SET_METHOD'; payload: HttpMethod }
  | { type: 'SET_HEADERS'; payload: HttpHeader[] }
  | { type: 'ADD_HEADER' }
  | { type: 'REMOVE_HEADER'; payload: number }
  | { type: 'UPDATE_HEADER'; payload: { index: number; header: HttpHeader } }
  | { type: 'SET_BODY'; payload: string }
  | { type: 'SET_TIMEOUT'; payload: number }
  | { type: 'START_REQUEST' }
  | { type: 'REQUEST_SUCCESS'; payload: HttpResponse }
  | { type: 'REQUEST_ERROR'; payload: string }
  | { type: 'RESET' };

/**
 * Converts form state to request config.
 */
export function formToConfig(form: HttpRequestFormState): HttpRequestConfig {
  return {
    url: form.url.trim(),
    method: form.method,
    headers: form.headers.filter((h) => h.enabled && h.key.trim()),
    body: form.body || undefined,
    timeout: form.timeout,
  };
}

/**
 * Creates a history entry from request/response.
 */
export function createHistoryEntry(
  config: HttpRequestConfig,
  response: HttpResponse | null,
  error?: string
): HttpHistoryEntry {
  return {
    id: `http-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    request: config,
    response,
    error,
  };
}

// Re-export shared types for convenience
export type { HttpRequestConfig, HttpResponse, HttpHistoryEntry, HttpMethod, HttpHeader };
