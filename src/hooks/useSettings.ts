/**
 * Custom hook for accessing and managing app settings.
 *
 * Provides a clean API for:
 * - Reading current settings
 * - Updating individual settings
 * - Resetting to defaults
 *
 * Settings are persisted immediately to AsyncStorage
 * when updated (handled by AppContext).
 */

import { useCallback } from 'react';
import { Alert } from 'react-native';
import {
  useAppContext,
  updateSettingsAction,
  resetSettingsAction,
  clearLogsAction,
  clearPersistedLogsAction,
} from '@/context/AppContext';
import { AppSettings, MaxLogEntriesOption, StorageKey } from '@/types';
import { storage } from '@/lib/storage';

/**
 * Return type for useSettings hook.
 */
export interface UseSettingsReturn {
  /** Current settings */
  settings: AppSettings;
  /** Whether settings are still loading */
  isLoading: boolean;
  /** Update a single setting */
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  /** Update multiple settings at once */
  updateSettings: (updates: Partial<AppSettings>) => void;
  /** Reset all settings to defaults */
  resetSettings: () => void;
  /** Clear all app data (logs + settings) with confirmation */
  clearAllData: () => void;
  /** Toggle auto-scroll default */
  toggleAutoScroll: () => void;
  /** Toggle hex display default */
  toggleHexDisplay: () => void;
  /** Set max log entries */
  setMaxLogEntries: (value: MaxLogEntriesOption) => void;
}

/**
 * Hook for managing application settings.
 *
 * @returns Settings state and management functions
 *
 * @example
 * ```tsx
 * function SettingsScreen() {
 *   const { settings, toggleAutoScroll, setMaxLogEntries } = useSettings();
 *
 *   return (
 *     <View>
 *       <ToggleRow
 *         label="Auto-scroll"
 *         value={settings.autoScrollDefault}
 *         onValueChange={toggleAutoScroll}
 *       />
 *     </View>
 *   );
 * }
 * ```
 */
export function useSettings(): UseSettingsReturn {
  const { state, dispatch } = useAppContext();

  /**
   * Update a single setting by key.
   */
  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      dispatch(updateSettingsAction({ [key]: value }));
    },
    [dispatch]
  );

  /**
   * Update multiple settings at once.
   */
  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      dispatch(updateSettingsAction(updates));
    },
    [dispatch]
  );

  /**
   * Reset all settings to defaults with confirmation.
   */
  const resetSettings = useCallback(() => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to their defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            dispatch(resetSettingsAction());
          },
        },
      ]
    );
  }, [dispatch]);

  /**
   * Clear all app data (logs + settings) with confirmation.
   */
  const clearAllData = useCallback(() => {
    Alert.alert(
      'Clear All Data',
      'This will remove all logs, history, and reset settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            // Clear state
            dispatch(clearLogsAction());
            dispatch(clearPersistedLogsAction());
            dispatch(resetSettingsAction());

            // Clear storage
            try {
              await Promise.all([
                storage.remove(StorageKey.LOGS),
                storage.remove(StorageKey.SETTINGS),
              ]);
            } catch (error) {
              console.error('Failed to clear storage:', error);
            }
          },
        },
      ]
    );
  }, [dispatch]);

  /**
   * Toggle auto-scroll default setting.
   */
  const toggleAutoScroll = useCallback(() => {
    dispatch(
      updateSettingsAction({
        autoScrollDefault: !state.settings.autoScrollDefault,
      })
    );
  }, [dispatch, state.settings.autoScrollDefault]);

  /**
   * Toggle hex display default setting.
   */
  const toggleHexDisplay = useCallback(() => {
    dispatch(
      updateSettingsAction({
        hexDisplayDefault: !state.settings.hexDisplayDefault,
      })
    );
  }, [dispatch, state.settings.hexDisplayDefault]);

  /**
   * Set max log entries option.
   */
  const setMaxLogEntries = useCallback(
    (value: MaxLogEntriesOption) => {
      dispatch(updateSettingsAction({ maxLogEntries: value }));
    },
    [dispatch]
  );

  return {
    settings: state.settings,
    isLoading: state.isLoading,
    updateSetting,
    updateSettings,
    resetSettings,
    clearAllData,
    toggleAutoScroll,
    toggleHexDisplay,
    setMaxLogEntries,
  };
}

export default useSettings;
