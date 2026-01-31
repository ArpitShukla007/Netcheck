/**
 * WebSocket feature-specific types.
 * Extends shared types with WebSocket-specific definitions.
 */

import {
  WsConnectionConfig,
  WsConnectionState,
  WsMessage,
  WsHistoryEntry,
  WsMessageDirection,
} from '@/types';

/**
 * WebSocket connection form state.
 */
export interface WsConnectionFormState {
  /** WebSocket server URL */
  url: string;
  /** Optional subprotocols (comma-separated) */
  protocols: string;
  /** Auto-reconnect on disconnect */
  autoReconnect: boolean;
}

/**
 * Default form state for WebSocket connections.
 */
export const DEFAULT_WS_FORM_STATE: WsConnectionFormState = {
  url: '',
  protocols: '',
  autoReconnect: false,
};

/**
 * WebSocket session state.
 */
export interface WsSessionState {
  /** Current form values */
  form: WsConnectionFormState;
  /** Current connection state */
  connectionState: WsConnectionState;
  /** Messages in current session */
  messages: WsMessage[];
  /** Pending message to send */
  pendingMessage: string;
  /** Session start timestamp */
  sessionStart: number | null;
  /** Error message if any */
  error: string | null;
}

/**
 * Actions for WebSocket state management.
 */
export type WsAction =
  | { type: 'SET_URL'; payload: string }
  | { type: 'SET_PROTOCOLS'; payload: string }
  | { type: 'SET_AUTO_RECONNECT'; payload: boolean }
  | { type: 'SET_PENDING_MESSAGE'; payload: string }
  | { type: 'CONNECT' }
  | { type: 'CONNECTED' }
  | { type: 'DISCONNECT' }
  | { type: 'DISCONNECTED' }
  | { type: 'MESSAGE_RECEIVED'; payload: WsMessage }
  | { type: 'MESSAGE_SENT'; payload: WsMessage }
  | { type: 'ERROR'; payload: string }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'RESET' };

/**
 * Converts form state to connection config.
 */
export function formToConfig(form: WsConnectionFormState): WsConnectionConfig {
  const protocols = form.protocols
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    url: form.url.trim(),
    protocols: protocols.length > 0 ? protocols : undefined,
  };
}

/**
 * Creates a history entry from session data.
 */
export function createHistoryEntry(
  config: WsConnectionConfig,
  messages: WsMessage[],
  sessionStart: number | null,
  error?: string
): WsHistoryEntry {
  const now = Date.now();
  return {
    id: `ws-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: sessionStart ?? now,
    config,
    messages: [...messages],
    duration: sessionStart ? now - sessionStart : undefined,
    error,
  };
}

/**
 * Validates a WebSocket URL.
 */
export function isValidWsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'ws:' || parsed.protocol === 'wss:';
  } catch {
    return false;
  }
}

// Re-export shared types for convenience
export type {
  WsConnectionConfig,
  WsConnectionState,
  WsMessage,
  WsHistoryEntry,
  WsMessageDirection,
};
