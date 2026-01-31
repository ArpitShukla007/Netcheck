/**
 * Networking utilities for HTTP and WebSocket operations.
 *
 * This module provides helper functions for making HTTP requests
 * and managing WebSocket connections with proper error handling
 * and timeout support.
 *
 * @example
 * ```typescript
 * import { httpClient, createWebSocket } from '@/lib/network';
 *
 * // Make HTTP request
 * const result = await httpClient.request({
 *   url: 'https://api.example.com/data',
 *   method: 'GET',
 *   headers: [],
 * });
 *
 * // Create WebSocket connection
 * const ws = createWebSocket({
 *   url: 'wss://echo.websocket.org',
 * });
 * ```
 */

import {
  HttpRequestConfig,
  HttpResponse,
  HttpHeader,
  WsConnectionConfig,
  WsConnectionState,
  WsMessage,
  generateId,
} from '@/types';
import { logger } from './logger';

/** Default request timeout in milliseconds */
const DEFAULT_TIMEOUT = 30000;

// ============================================================================
// HTTP Client
// ============================================================================

/**
 * Converts HttpHeader array to a headers object.
 */
function headersToObject(headers: HttpHeader[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const header of headers) {
    if (header.enabled && header.key.trim()) {
      result[header.key.trim()] = header.value;
    }
  }
  return result;
}

/**
 * Extracts headers from a fetch Response.
 */
function extractResponseHeaders(response: Response): Record<string, string> {
  const headers: Record<string, string> = {};
  response.headers.forEach((value: string, key: string) => {
    headers[key] = value;
  });
  return headers;
}

/**
 * Calculates approximate size of response body in bytes.
 */
function calculateBodySize(body: string): number {
  // Use Blob for accurate byte count (handles unicode correctly)
  try {
    return new Blob([body]).size;
  } catch {
    // Fallback to string length if Blob not available
    return body.length;
  }
}

/**
 * HTTP client for making requests.
 */
export const httpClient = {
  /**
   * Makes an HTTP request with the given configuration.
   *
   * @param config - Request configuration
   * @returns Promise resolving to response data or error
   */
  async request(config: HttpRequestConfig): Promise<{
    response: HttpResponse | null;
    error: string | null;
  }> {
    const timeout = config.timeout ?? DEFAULT_TIMEOUT;
    const startTime = performance.now();

    logger.info('HTTP request started', {
      method: config.method,
      url: config.url,
    });

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      // Validate URL
      if (!config.url.trim()) {
        throw new Error('URL is required');
      }

      // Build fetch options
      const options: RequestInit = {
        method: config.method,
        headers: headersToObject(config.headers),
        signal: controller.signal,
      };

      // Add body for methods that support it
      if (config.body && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
        options.body = config.body;
      }

      // Make the request
      const fetchResponse = await fetch(config.url, options);
      const body = await fetchResponse.text();

      const duration = Math.round(performance.now() - startTime);

      const response: HttpResponse = {
        status: fetchResponse.status,
        statusText: fetchResponse.statusText,
        headers: extractResponseHeaders(fetchResponse),
        body,
        duration,
        size: calculateBodySize(body),
      };

      logger.info('HTTP request completed', {
        status: response.status,
        duration: response.duration,
        size: response.size,
      });

      return { response, error: null };
    } catch (error) {
      const duration = Math.round(performance.now() - startTime);
      let errorMessage: string;

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = `Request timed out after ${timeout}ms`;
        } else {
          errorMessage = error.message;
        }
      } else {
        errorMessage = String(error);
      }

      logger.error('HTTP request failed', {
        error: errorMessage,
        duration,
      });

      return { response: null, error: errorMessage };
    } finally {
      clearTimeout(timeoutId);
    }
  },

  /**
   * Makes a GET request.
   */
  async get(
    url: string,
    headers: HttpHeader[] = [],
    timeout?: number
  ): Promise<{ response: HttpResponse | null; error: string | null }> {
    return this.request({ url, method: 'GET', headers, timeout });
  },

  /**
   * Makes a POST request.
   */
  async post(
    url: string,
    body: string,
    headers: HttpHeader[] = [],
    timeout?: number
  ): Promise<{ response: HttpResponse | null; error: string | null }> {
    return this.request({ url, method: 'POST', headers, body, timeout });
  },

  /**
   * Validates if a string is a valid URL.
   */
  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Parses URL components.
   */
  parseUrl(url: string): {
    valid: boolean;
    protocol?: string;
    host?: string;
    pathname?: string;
    search?: string;
  } {
    try {
      const parsed = new URL(url);
      return {
        valid: true,
        protocol: parsed.protocol,
        host: parsed.host,
        pathname: parsed.pathname,
        search: parsed.search,
      };
    } catch {
      return { valid: false };
    }
  },
};

// ============================================================================
// WebSocket Manager
// ============================================================================

/**
 * Callback types for WebSocket events.
 */
export interface WsCallbacks {
  onOpen?: () => void;
  onMessage?: (message: WsMessage) => void;
  onError?: (error: string) => void;
  onClose?: (code: number, reason: string) => void;
  onStateChange?: (state: WsConnectionState) => void;
}

/**
 * WebSocket connection manager instance.
 */
export interface WsConnection {
  /** Current connection state */
  getState: () => WsConnectionState;
  /** Send a message */
  send: (data: string) => boolean;
  /** Close the connection */
  close: (code?: number, reason?: string) => void;
  /** Get all messages */
  getMessages: () => WsMessage[];
  /** Clear message history */
  clearMessages: () => void;
}

/**
 * Creates a WebSocket connection with managed state and callbacks.
 *
 * @param config - WebSocket connection configuration
 * @param callbacks - Event callbacks
 * @returns WebSocket connection manager
 */
export function createWebSocket(config: WsConnectionConfig, callbacks: WsCallbacks): WsConnection {
  let state: WsConnectionState = 'disconnected';
  let socket: WebSocket | null = null;
  const messages: WsMessage[] = [];

  /**
   * Updates connection state and notifies callback.
   */
  function setState(newState: WsConnectionState): void {
    state = newState;
    callbacks.onStateChange?.(newState);
  }

  /**
   * Adds a message to history and notifies callback.
   */
  function addMessage(direction: WsMessage['direction'], data: string): WsMessage {
    const message: WsMessage = {
      id: generateId(),
      timestamp: Date.now(),
      direction,
      data,
    };
    messages.push(message);
    callbacks.onMessage?.(message);
    return message;
  }

  // Validate URL
  if (!config.url.trim()) {
    logger.error('WebSocket URL is required');
    setState('error');
    callbacks.onError?.('WebSocket URL is required');
    return {
      getState: () => state,
      send: () => false,
      close: () => {},
      getMessages: () => [...messages],
      clearMessages: () => {
        messages.length = 0;
      },
    };
  }

  // Create WebSocket
  try {
    logger.info('WebSocket connecting', { url: config.url });
    setState('connecting');

    socket = config.protocols
      ? new WebSocket(config.url, config.protocols)
      : new WebSocket(config.url);

    socket.onopen = () => {
      logger.info('WebSocket connected');
      setState('connected');
      callbacks.onOpen?.();
    };

    socket.onmessage = (event) => {
      const data = typeof event.data === 'string' ? event.data : String(event.data);
      logger.debug('WebSocket message received', { size: data.length });
      addMessage('received', data);
    };

    socket.onerror = () => {
      logger.error('WebSocket error');
      setState('error');
      callbacks.onError?.('WebSocket connection error');
    };

    socket.onclose = (event) => {
      logger.info('WebSocket closed', { code: event.code, reason: event.reason });
      setState('disconnected');
      callbacks.onClose?.(event.code, event.reason);
      socket = null;
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('WebSocket creation failed', { error: errorMessage });
    setState('error');
    callbacks.onError?.(errorMessage);
  }

  return {
    getState: () => state,

    send: (data: string): boolean => {
      if (!socket || state !== 'connected') {
        logger.warn('Cannot send: WebSocket not connected');
        return false;
      }

      try {
        socket.send(data);
        addMessage('sent', data);
        logger.debug('WebSocket message sent', { size: data.length });
        return true;
      } catch (error) {
        logger.error('WebSocket send failed', { error });
        return false;
      }
    },

    close: (code = 1000, reason = 'Client closed connection'): void => {
      if (socket) {
        logger.info('WebSocket closing', { code, reason });
        socket.close(code, reason);
      }
    },

    getMessages: () => [...messages],

    clearMessages: () => {
      messages.length = 0;
    },
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Formats bytes into a human-readable string.
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = bytes / Math.pow(k, i);

  return `${size.toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

/**
 * Formats milliseconds into a human-readable duration.
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Extracts a status category from an HTTP status code.
 */
export function getStatusCategory(
  status: number
): 'info' | 'success' | 'redirect' | 'clientError' | 'serverError' {
  if (status < 200) return 'info';
  if (status < 300) return 'success';
  if (status < 400) return 'redirect';
  if (status < 500) return 'clientError';
  return 'serverError';
}

/**
 * Checks if an HTTP status indicates success (2xx).
 */
export function isSuccessStatus(status: number): boolean {
  return status >= 200 && status < 300;
}
