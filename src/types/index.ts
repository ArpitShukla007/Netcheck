/**
 * Shared type definitions for the NetCheck application.
 * These types are used across multiple features and modules.
 */

// ============================================================================
// Log Types
// ============================================================================

/**
 * Log severity levels ordered from least to most severe.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * A single log entry with metadata.
 */
export interface LogEntry {
  /** Unique identifier for the log entry */
  id: string;
  /** Unix timestamp in milliseconds */
  timestamp: number;
  /** Severity level of the log */
  level: LogLevel;
  /** Human-readable log message */
  message: string;
  /** Optional additional data payload */
  data?: unknown;
}

/**
 * Callback function type for log subscribers.
 */
export type LogSubscriber = (entry: LogEntry) => void;

// ============================================================================
// Storage Types
// ============================================================================

/**
 * Known storage keys for type-safe storage access.
 * Add new keys here as features require persistent storage.
 */
export enum StorageKey {
  /** HTTP request history */
  HTTP_HISTORY = 'netcheck:http_history',
  /** WebSocket connection history */
  WS_HISTORY = 'netcheck:ws_history',
  /** User preferences/settings */
  SETTINGS = 'netcheck:settings',
  /** Application logs */
  LOGS = 'netcheck:logs',
}

/**
 * Result type for storage operations that may fail.
 */
export type StorageResult<T> = { success: true; data: T } | { success: false; error: string };

// ============================================================================
// Network Types
// ============================================================================

/**
 * Supported HTTP methods for requests.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

/**
 * HTTP header key-value pair.
 */
export interface HttpHeader {
  key: string;
  value: string;
  enabled: boolean;
}

/**
 * Configuration for an HTTP request.
 */
export interface HttpRequestConfig {
  /** Target URL */
  url: string;
  /** HTTP method */
  method: HttpMethod;
  /** Request headers */
  headers: HttpHeader[];
  /** Request body (for POST, PUT, PATCH) */
  body?: string;
  /** Request timeout in milliseconds */
  timeout?: number;
}

/**
 * Result of an HTTP request.
 */
export interface HttpResponse {
  /** HTTP status code */
  status: number;
  /** HTTP status text */
  statusText: string;
  /** Response headers */
  headers: Record<string, string>;
  /** Response body as string */
  body: string;
  /** Time taken in milliseconds */
  duration: number;
  /** Response size in bytes */
  size: number;
}

/**
 * A complete HTTP request/response record for history.
 */
export interface HttpHistoryEntry {
  /** Unique identifier */
  id: string;
  /** When the request was made */
  timestamp: number;
  /** Request configuration */
  request: HttpRequestConfig;
  /** Response data (null if request failed) */
  response: HttpResponse | null;
  /** Error message if request failed */
  error?: string;
}

// ============================================================================
// WebSocket Types
// ============================================================================

/**
 * WebSocket connection states.
 */
export type WsConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

/**
 * Direction of a WebSocket message.
 */
export type WsMessageDirection = 'sent' | 'received';

/**
 * A single WebSocket message.
 */
export interface WsMessage {
  /** Unique identifier */
  id: string;
  /** When the message was sent/received */
  timestamp: number;
  /** Message direction */
  direction: WsMessageDirection;
  /** Message content */
  data: string;
}

/**
 * Configuration for a WebSocket connection.
 */
export interface WsConnectionConfig {
  /** WebSocket server URL */
  url: string;
  /** Optional protocols */
  protocols?: string[];
}

/**
 * A complete WebSocket session for history.
 */
export interface WsHistoryEntry {
  /** Unique identifier */
  id: string;
  /** When the connection was initiated */
  timestamp: number;
  /** Connection configuration */
  config: WsConnectionConfig;
  /** Messages exchanged during the session */
  messages: WsMessage[];
  /** Total duration of the connection in ms */
  duration?: number;
  /** Error if connection failed */
  error?: string;
}

// ============================================================================
// Settings Types
// ============================================================================

/**
 * Valid max log entry options for settings dropdown.
 */
export type MaxLogEntriesOption = 200 | 500 | 1000;

/**
 * Application settings/preferences.
 */
export interface AppSettings {
  /** Default HTTP timeout in ms */
  defaultTimeout: number;
  /** Maximum history entries to keep */
  maxHistoryEntries: number;
  /** Maximum log entries to keep in session */
  maxLogEntries: MaxLogEntriesOption;
  /** Maximum log entries to persist to storage */
  maxPersistedLogs: number;
  /** Enable verbose logging */
  verboseLogging: boolean;
  /** Theme preference */
  theme: 'light' | 'dark' | 'system';
  /** Default state for auto-scroll in log viewer */
  autoScrollDefault: boolean;
  /** Default state for hex display in log viewer */
  hexDisplayDefault: boolean;
}

/**
 * Default application settings.
 */
export const DEFAULT_SETTINGS: AppSettings = {
  defaultTimeout: 30000,
  maxHistoryEntries: 100,
  maxLogEntries: 500,
  maxPersistedLogs: 200,
  verboseLogging: false,
  theme: 'system',
  autoScrollDefault: true,
  hexDisplayDefault: false,
};

/**
 * Available options for max log entries dropdown.
 */
export const MAX_LOG_ENTRIES_OPTIONS: MaxLogEntriesOption[] = [200, 500, 1000];

// ============================================================================
// UI Types
// ============================================================================

/**
 * Common props for screen components.
 */
export interface ScreenProps {
  /** Enable scrolling */
  scroll?: boolean;
  /** Apply standard padding */
  padding?: boolean;
  /** Child components */
  children: React.ReactNode;
}

/**
 * Status indicator types for UI feedback.
 */
export type StatusType = 'idle' | 'loading' | 'success' | 'error';

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Makes all properties of T optional recursively.
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Extracts the resolved type from a Promise.
 */
export type Awaited<T> = T extends Promise<infer U> ? U : T;

/**
 * Creates a type-safe ID generator result.
 */
export type UniqueId = string & { readonly __brand: unique symbol };

// ============================================================================
// Re-export Utilities and Log Types
// ============================================================================

export { generateId } from './utils';
export * from './log';
