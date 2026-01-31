/**
 * Enhanced log types for the NetCheck application.
 *
 * This module defines the log entry structure used throughout the app
 * for tracking HTTP requests, WebSocket messages, and system events.
 *
 * Key design decisions:
 * - Source field allows filtering by feature (HTTP/WS/System)
 * - Direction field indicates data flow (sent/received/info/error)
 * - Optional rawBytesHex supports binary data display in hex format
 * - Timestamp is Unix ms for easy sorting and formatting
 */

import { generateId } from './utils';

// ============================================================================
// Log Source & Direction
// ============================================================================

/**
 * Source of a log entry - which feature generated it.
 */
export type LogSource = 'http' | 'websocket' | 'system';

/**
 * Direction/type of log entry.
 * - sent: Outgoing data (request sent, message sent)
 * - received: Incoming data (response received, message received)
 * - info: Informational message (connection opened, etc.)
 * - error: Error condition
 */
export type LogDirection = 'sent' | 'received' | 'info' | 'error';

// ============================================================================
// Log Entry
// ============================================================================

/**
 * A single log entry with full metadata.
 *
 * This is the primary log type used for the log viewer and history.
 * It differs from the internal logger's LogEntry by having source/direction
 * instead of level, making it more suitable for network activity tracking.
 */
export interface AppLogEntry {
  /** Unique identifier for the log entry */
  id: string;
  /** Unix timestamp in milliseconds */
  timestamp: number;
  /** Which feature generated this log */
  source: LogSource;
  /** Direction/type of the log */
  direction: LogDirection;
  /** Human-readable log text */
  text: string;
  /**
   * Optional hex representation of raw bytes.
   * Used for WebSocket binary messages or raw HTTP bodies.
   * When present, LogViewer can toggle between text and hex display.
   */
  rawBytesHex?: string;
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Creates a new log entry with auto-generated ID and timestamp.
 *
 * @param source - Which feature is logging (http/websocket/system)
 * @param direction - Type of log (sent/received/info/error)
 * @param text - Human-readable message
 * @param rawBytesHex - Optional hex representation of binary data
 * @returns Complete AppLogEntry
 *
 * @example
 * ```typescript
 * const entry = createLogEntry('http', 'sent', 'GET https://api.example.com');
 * const wsEntry = createLogEntry('websocket', 'received', 'Binary message', 'deadbeef');
 * ```
 */
export function createLogEntry(
  source: LogSource,
  direction: LogDirection,
  text: string,
  rawBytesHex?: string
): AppLogEntry {
  return {
    id: generateId(),
    timestamp: Date.now(),
    source,
    direction,
    text,
    rawBytesHex,
  };
}

/**
 * Creates an HTTP log entry.
 */
export function createHttpLog(direction: 'sent' | 'received' | 'error', text: string): AppLogEntry {
  return createLogEntry('http', direction, text);
}

/**
 * Creates a WebSocket log entry.
 */
export function createWsLog(
  direction: LogDirection,
  text: string,
  rawBytesHex?: string
): AppLogEntry {
  return createLogEntry('websocket', direction, text, rawBytesHex);
}

/**
 * Creates a system log entry (app events, errors, etc.).
 */
export function createSystemLog(direction: 'info' | 'error', text: string): AppLogEntry {
  return createLogEntry('system', direction, text);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Converts a string to hex representation.
 * Useful for displaying binary data in the log viewer.
 */
export function stringToHex(str: string): string {
  let hex = '';
  for (let i = 0; i < str.length; i++) {
    const charCode = str.charCodeAt(i);
    hex += charCode.toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Converts hex string back to regular string.
 */
export function hexToString(hex: string): string {
  let str = '';
  for (let i = 0; i < hex.length; i += 2) {
    const charCode = parseInt(hex.substring(i, i + 2), 16);
    str += String.fromCharCode(charCode);
  }
  return str;
}

/**
 * Formats a hex string with spacing for readability.
 * Groups bytes in pairs separated by spaces.
 *
 * @example
 * formatHex('deadbeef') // 'de ad be ef'
 */
export function formatHex(hex: string): string {
  return hex.match(/.{1,2}/g)?.join(' ') ?? hex;
}

/**
 * Gets a display-friendly source label.
 */
export function getSourceLabel(source: LogSource): string {
  switch (source) {
    case 'http':
      return 'HTTP';
    case 'websocket':
      return 'WS';
    case 'system':
      return 'SYS';
  }
}

/**
 * Gets an icon name for the log direction.
 */
export function getDirectionIcon(direction: LogDirection): string {
  switch (direction) {
    case 'sent':
      return 'arrow-up';
    case 'received':
      return 'arrow-down';
    case 'info':
      return 'information-circle';
    case 'error':
      return 'alert-circle';
  }
}

/**
 * Gets a color key for the log direction (matches theme colors).
 */
export function getDirectionColor(
  direction: LogDirection
): 'primary' | 'success' | 'info' | 'error' {
  switch (direction) {
    case 'sent':
      return 'primary';
    case 'received':
      return 'success';
    case 'info':
      return 'info';
    case 'error':
      return 'error';
  }
}
