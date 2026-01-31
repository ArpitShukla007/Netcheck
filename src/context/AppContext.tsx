/**
 * Global application state management using React Context + useReducer.
 *
 * This module provides centralized state for:
 * - Session logs (in-memory, cleared on app restart)
 * - Persisted logs (saved to AsyncStorage for history)
 * - App settings (persisted immediately on change)
 *
 * Key design decisions:
 * - useReducer for predictable state updates
 * - Throttled persistence for logs (avoid excessive writes)
 * - Immediate persistence for settings (user expects instant save)
 * - Error boundaries around storage operations
 * - Separate session vs persisted logs for performance
 */

import React, { createContext, useContext, useReducer, useEffect, useRef, ReactNode } from 'react';
import { AppSettings, DEFAULT_SETTINGS, StorageKey, AppLogEntry } from '@/types';
import { storage } from '@/lib/storage';

// ============================================================================
// State Types
// ============================================================================

/**
 * Global application state shape.
 */
export interface AppState {
  /** Current session logs (in-memory only) */
  logs: AppLogEntry[];
  /** Persisted logs loaded from storage (history) */
  persistedLogs: AppLogEntry[];
  /** Application settings */
  settings: AppSettings;
  /** Whether initial data has been loaded from storage */
  isInitialized: boolean;
  /** Loading state for async operations */
  isLoading: boolean;
}

/**
 * Initial state before loading from storage.
 */
const initialState: AppState = {
  logs: [],
  persistedLogs: [],
  settings: DEFAULT_SETTINGS,
  isInitialized: false,
  isLoading: true,
};

// ============================================================================
// Action Types
// ============================================================================

/**
 * All possible state actions.
 */
export type AppAction =
  | { type: 'INITIALIZE'; payload: { logs: AppLogEntry[]; settings: AppSettings } }
  | { type: 'APPEND_LOG'; payload: AppLogEntry }
  | { type: 'CLEAR_LOGS' }
  | { type: 'CLEAR_PERSISTED_LOGS' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'RESET_SETTINGS' }
  | { type: 'SET_LOADING'; payload: boolean };

// ============================================================================
// Reducer
// ============================================================================

/**
 * App state reducer - pure function for state transitions.
 */
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'INITIALIZE':
      return {
        ...state,
        persistedLogs: action.payload.logs,
        settings: { ...DEFAULT_SETTINGS, ...action.payload.settings },
        isInitialized: true,
        isLoading: false,
      };

    case 'APPEND_LOG': {
      const maxLogs = state.settings.maxLogEntries;
      const newLogs = [...state.logs, action.payload];
      // Trim to max entries, removing oldest first
      const trimmedLogs =
        newLogs.length > maxLogs ? newLogs.slice(newLogs.length - maxLogs) : newLogs;
      return {
        ...state,
        logs: trimmedLogs,
      };
    }

    case 'CLEAR_LOGS':
      return {
        ...state,
        logs: [],
      };

    case 'CLEAR_PERSISTED_LOGS':
      return {
        ...state,
        persistedLogs: [],
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case 'RESET_SETTINGS':
      return {
        ...state,
        settings: DEFAULT_SETTINGS,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    default:
      return state;
  }
}

// ============================================================================
// Context
// ============================================================================

/**
 * Context value type - state plus dispatch.
 */
interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

/**
 * React Context for global app state.
 */
const AppContext = createContext<AppContextValue | null>(null);

// ============================================================================
// Provider
// ============================================================================

/**
 * Props for AppProvider component.
 */
interface AppProviderProps {
  children: ReactNode;
}

/**
 * Debounce delay for persisting logs to storage (ms).
 * Prevents excessive writes when many logs arrive quickly.
 */
const PERSIST_DEBOUNCE_MS = 500;

/**
 * AppProvider component - wraps app with global state.
 *
 * Handles:
 * - Loading persisted data on mount
 * - Throttled persistence of logs
 * - Immediate persistence of settings
 *
 * @example
 * ```tsx
 * <AppProvider>
 *   <App />
 * </AppProvider>
 * ```
 */
export function AppProvider({ children }: AppProviderProps): React.JSX.Element {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Ref for debounce timer
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track previous logs length for persistence trigger
  const prevLogsLengthRef = useRef(0);

  // ========================================
  // Load persisted data on mount
  // ========================================
  useEffect(() => {
    async function loadPersistedData(): Promise<void> {
      try {
        // Load logs and settings in parallel
        const [logsResult, settingsResult] = await Promise.all([
          storage.get<AppLogEntry[]>(StorageKey.LOGS),
          storage.get<AppSettings>(StorageKey.SETTINGS),
        ]);

        dispatch({
          type: 'INITIALIZE',
          payload: {
            logs: logsResult ?? [],
            settings: settingsResult ?? DEFAULT_SETTINGS,
          },
        });
      } catch (error) {
        // Log error but don't crash - use defaults
        console.error('Failed to load persisted data:', error);
        dispatch({
          type: 'INITIALIZE',
          payload: {
            logs: [],
            settings: DEFAULT_SETTINGS,
          },
        });
      }
    }

    loadPersistedData();
  }, []);

  // ========================================
  // Persist logs with debouncing
  // ========================================
  useEffect(() => {
    // Skip if not initialized or no new logs
    if (!state.isInitialized) return;
    if (state.logs.length === prevLogsLengthRef.current) return;

    prevLogsLengthRef.current = state.logs.length;

    // Clear existing timer
    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
    }

    // Set new debounced timer
    persistTimerRef.current = setTimeout(async () => {
      try {
        // Combine session logs with persisted logs, then trim
        const maxPersisted = state.settings.maxPersistedLogs;
        const allLogs = [...state.persistedLogs, ...state.logs];
        const logsToSave = allLogs.slice(-maxPersisted);

        await storage.set(StorageKey.LOGS, logsToSave);
      } catch (error) {
        // Log error but don't crash
        console.error('Failed to persist logs:', error);
      }
    }, PERSIST_DEBOUNCE_MS);

    // Cleanup timer on unmount
    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
      }
    };
  }, [state.logs, state.isInitialized, state.persistedLogs, state.settings.maxPersistedLogs]);

  // ========================================
  // Persist settings immediately on change
  // ========================================
  const prevSettingsRef = useRef<AppSettings | null>(null);

  useEffect(() => {
    // Skip if not initialized
    if (!state.isInitialized) return;

    // Skip if settings haven't changed
    if (prevSettingsRef.current === null) {
      prevSettingsRef.current = state.settings;
      return;
    }

    // Check if settings actually changed
    const settingsChanged =
      JSON.stringify(prevSettingsRef.current) !== JSON.stringify(state.settings);

    if (!settingsChanged) return;

    prevSettingsRef.current = state.settings;

    // Persist immediately (no debounce for settings)
    async function persistSettings(): Promise<void> {
      try {
        await storage.set(StorageKey.SETTINGS, state.settings);
      } catch (error) {
        console.error('Failed to persist settings:', error);
      }
    }

    persistSettings();
  }, [state.settings, state.isInitialized]);

  // ========================================
  // Provide context value
  // ========================================
  const contextValue: AppContextValue = {
    state,
    dispatch,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook to access the app context.
 * Throws if used outside of AppProvider.
 *
 * @returns Context value with state and dispatch
 *
 * @example
 * ```tsx
 * const { state, dispatch } = useAppContext();
 * ```
 */
export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);

  if (context === null) {
    throw new Error('useAppContext must be used within an AppProvider');
  }

  return context;
}

// ============================================================================
// Action Creators (for convenience)
// ============================================================================

/**
 * Creates an APPEND_LOG action.
 */
export function appendLogAction(entry: AppLogEntry): AppAction {
  return { type: 'APPEND_LOG', payload: entry };
}

/**
 * Creates a CLEAR_LOGS action.
 */
export function clearLogsAction(): AppAction {
  return { type: 'CLEAR_LOGS' };
}

/**
 * Creates a CLEAR_PERSISTED_LOGS action.
 */
export function clearPersistedLogsAction(): AppAction {
  return { type: 'CLEAR_PERSISTED_LOGS' };
}

/**
 * Creates an UPDATE_SETTINGS action.
 */
export function updateSettingsAction(settings: Partial<AppSettings>): AppAction {
  return { type: 'UPDATE_SETTINGS', payload: settings };
}

/**
 * Creates a RESET_SETTINGS action.
 */
export function resetSettingsAction(): AppAction {
  return { type: 'RESET_SETTINGS' };
}

export default AppProvider;
