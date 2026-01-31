/**
 * Custom hook for accessing and managing logs.
 *
 * Provides a clean API for:
 * - Reading current session logs
 * - Reading persisted history logs
 * - Appending new log entries
 * - Clearing session or persisted logs
 *
 * This hook abstracts away the context dispatch mechanism,
 * providing simple functions that components can call.
 */

import { useCallback } from 'react';
import { Alert } from 'react-native';
import {
  useAppContext,
  appendLogAction,
  clearLogsAction,
  clearPersistedLogsAction,
} from '@/context/AppContext';
import { AppLogEntry, LogDirection, createHttpLog, createWsLog, createSystemLog } from '@/types';
import { storage } from '@/lib/storage';
import { StorageKey } from '@/types';

/**
 * Return type for useLogs hook.
 */
export interface UseLogsReturn {
  /** Current session logs (in-memory) */
  logs: AppLogEntry[];
  /** Persisted logs from storage (history) */
  persistedLogs: AppLogEntry[];
  /** Combined logs (persisted + session) for display */
  allLogs: AppLogEntry[];
  /** Whether data is still loading */
  isLoading: boolean;
  /** Append a log entry to the session */
  appendLog: (entry: AppLogEntry) => void;
  /** Create and append an HTTP log */
  logHttp: (direction: 'sent' | 'received' | 'error', text: string) => void;
  /** Create and append a WebSocket log */
  logWs: (direction: LogDirection, text: string, rawBytesHex?: string) => void;
  /** Create and append a system log */
  logSystem: (direction: 'info' | 'error', text: string) => void;
  /** Clear current session logs */
  clearLogs: () => void;
  /** Clear persisted history logs (with confirmation) */
  clearPersistedLogs: () => void;
  /** Clear all logs (session + persisted, with confirmation) */
  clearAllLogs: () => void;
}

/**
 * Hook for managing application logs.
 *
 * @returns Log state and management functions
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { logs, logHttp, clearLogs } = useLogs();
 *
 *   const handleRequest = async () => {
 *     logHttp('sent', 'GET https://api.example.com');
 *     // ... make request
 *     logHttp('received', '200 OK');
 *   };
 *
 *   return <LogViewer logs={logs} onClear={clearLogs} />;
 * }
 * ```
 */
export function useLogs(): UseLogsReturn {
  const { state, dispatch } = useAppContext();

  /**
   * Append a raw log entry.
   */
  const appendLog = useCallback(
    (entry: AppLogEntry) => {
      dispatch(appendLogAction(entry));
    },
    [dispatch]
  );

  /**
   * Create and append an HTTP log.
   */
  const logHttp = useCallback(
    (direction: 'sent' | 'received' | 'error', text: string) => {
      const entry = createHttpLog(direction, text);
      dispatch(appendLogAction(entry));
    },
    [dispatch]
  );

  /**
   * Create and append a WebSocket log.
   */
  const logWs = useCallback(
    (direction: LogDirection, text: string, rawBytesHex?: string) => {
      const entry = createWsLog(direction, text, rawBytesHex);
      dispatch(appendLogAction(entry));
    },
    [dispatch]
  );

  /**
   * Create and append a system log.
   */
  const logSystem = useCallback(
    (direction: 'info' | 'error', text: string) => {
      const entry = createSystemLog(direction, text);
      dispatch(appendLogAction(entry));
    },
    [dispatch]
  );

  /**
   * Clear current session logs.
   */
  const clearLogs = useCallback(() => {
    dispatch(clearLogsAction());
  }, [dispatch]);

  /**
   * Clear persisted history logs with confirmation.
   */
  const clearPersistedLogs = useCallback(() => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all log history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            dispatch(clearPersistedLogsAction());
            // Also clear from storage
            try {
              await storage.remove(StorageKey.LOGS);
            } catch (error) {
              console.error('Failed to clear persisted logs:', error);
            }
          },
        },
      ]
    );
  }, [dispatch]);

  /**
   * Clear all logs (session + persisted) with confirmation.
   */
  const clearAllLogs = useCallback(() => {
    Alert.alert(
      'Clear All Logs',
      'Are you sure you want to clear all logs (session and history)? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            dispatch(clearLogsAction());
            dispatch(clearPersistedLogsAction());
            try {
              await storage.remove(StorageKey.LOGS);
            } catch (error) {
              console.error('Failed to clear persisted logs:', error);
            }
          },
        },
      ]
    );
  }, [dispatch]);

  // Combine persisted and session logs for full history view
  const allLogs = [...state.persistedLogs, ...state.logs];

  return {
    logs: state.logs,
    persistedLogs: state.persistedLogs,
    allLogs,
    isLoading: state.isLoading,
    appendLog,
    logHttp,
    logWs,
    logSystem,
    clearLogs,
    clearPersistedLogs,
    clearAllLogs,
  };
}

export default useLogs;
