/**
 * History feature-specific types.
 * Types for managing request/connection history.
 */

import { HttpHistoryEntry, WsHistoryEntry } from '@/types';

/**
 * Union type for all history entry types.
 */
export type HistoryEntry = HttpHistoryEntry | WsHistoryEntry;

/**
 * Type discriminator for history entries.
 */
export type HistoryEntryType = 'http' | 'websocket';

/**
 * History filter options.
 */
export interface HistoryFilter {
  /** Filter by entry type */
  type: HistoryEntryType | 'all';
  /** Search query for URL */
  searchQuery: string;
  /** Date range start (timestamp) */
  startDate: number | null;
  /** Date range end (timestamp) */
  endDate: number | null;
  /** Filter by success/error status */
  status: 'all' | 'success' | 'error';
}

/**
 * Default history filter state.
 */
export const DEFAULT_HISTORY_FILTER: HistoryFilter = {
  type: 'all',
  searchQuery: '',
  startDate: null,
  endDate: null,
  status: 'all',
};

/**
 * History list state.
 */
export interface HistoryListState {
  /** HTTP request history */
  httpHistory: HttpHistoryEntry[];
  /** WebSocket session history */
  wsHistory: WsHistoryEntry[];
  /** Current filter settings */
  filter: HistoryFilter;
  /** Loading state */
  isLoading: boolean;
}

/**
 * Actions for history state management.
 */
export type HistoryAction =
  | { type: 'SET_HTTP_HISTORY'; payload: HttpHistoryEntry[] }
  | { type: 'SET_WS_HISTORY'; payload: WsHistoryEntry[] }
  | { type: 'ADD_HTTP_ENTRY'; payload: HttpHistoryEntry }
  | { type: 'ADD_WS_ENTRY'; payload: WsHistoryEntry }
  | { type: 'REMOVE_ENTRY'; payload: { type: HistoryEntryType; id: string } }
  | { type: 'CLEAR_HISTORY'; payload: HistoryEntryType | 'all' }
  | { type: 'SET_FILTER'; payload: Partial<HistoryFilter> }
  | { type: 'RESET_FILTER' }
  | { type: 'SET_LOADING'; payload: boolean };

/**
 * Determines the type of a history entry.
 */
export function getEntryType(entry: HistoryEntry): HistoryEntryType {
  if ('request' in entry) {
    return 'http';
  }
  return 'websocket';
}

/**
 * Type guard for HTTP history entries.
 */
export function isHttpEntry(entry: HistoryEntry): entry is HttpHistoryEntry {
  return 'request' in entry;
}

/**
 * Type guard for WebSocket history entries.
 */
export function isWsEntry(entry: HistoryEntry): entry is WsHistoryEntry {
  return 'config' in entry && 'messages' in entry;
}

/**
 * Checks if an entry matches the current filter.
 */
export function matchesFilter(entry: HistoryEntry, filter: HistoryFilter): boolean {
  // Type filter
  if (filter.type !== 'all') {
    const entryType = getEntryType(entry);
    if (entryType !== filter.type) {
      return false;
    }
  }

  // Search query
  if (filter.searchQuery.trim()) {
    const query = filter.searchQuery.toLowerCase();
    const url = isHttpEntry(entry) ? entry.request.url : entry.config.url;
    if (!url.toLowerCase().includes(query)) {
      return false;
    }
  }

  // Date range
  if (filter.startDate && entry.timestamp < filter.startDate) {
    return false;
  }
  if (filter.endDate && entry.timestamp > filter.endDate) {
    return false;
  }

  // Status filter
  if (filter.status !== 'all') {
    const hasError = isHttpEntry(entry)
      ? entry.error !== undefined || entry.response === null
      : entry.error !== undefined;

    if (filter.status === 'success' && hasError) {
      return false;
    }
    if (filter.status === 'error' && !hasError) {
      return false;
    }
  }

  return true;
}

/**
 * Sorts entries by timestamp (newest first).
 */
export function sortByTimestamp<T extends { timestamp: number }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Formats a timestamp for display.
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString();
}

// Re-export shared types for convenience
export type { HttpHistoryEntry, WsHistoryEntry };
