/**
 * Settings screen - App preferences and configuration.
 *
 * This screen provides user-configurable settings:
 * - Log Viewer defaults (auto-scroll, hex display)
 * - Storage limits (max log entries)
 * - Network defaults (timeout)
 * - Debug options (verbose logging)
 * - Clear data options
 * - App information (version)
 *
 * All settings are persisted immediately to AsyncStorage
 * via the global state management system.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, useColorScheme, Linking, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import {
  Screen,
  Card,
  TextField,
  ToggleRow,
  PrimaryButton,
  getColors,
  spacing,
  typography,
  borderRadius,
} from '@/components';
import { useSettings } from '@/hooks';
import { MAX_LOG_ENTRIES_OPTIONS, MaxLogEntriesOption } from '@/types';

/**
 * Dropdown option for max log entries.
 */
interface DropdownOption {
  value: MaxLogEntriesOption;
  label: string;
}

const MAX_ENTRIES_OPTIONS: DropdownOption[] = MAX_LOG_ENTRIES_OPTIONS.map((value) => ({
  value,
  label: `${value} entries`,
}));

/**
 * Settings screen component.
 */
export default function SettingsScreen(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const {
    settings,
    updateSetting,
    toggleAutoScroll,
    toggleHexDisplay,
    setMaxLogEntries,
    resetSettings,
    clearAllData,
  } = useSettings();

  // Dropdown visibility state
  const [showMaxEntriesDropdown, setShowMaxEntriesDropdown] = useState(false);

  /**
   * Handle timeout input change.
   */
  function handleTimeoutChange(text: string): void {
    const value = parseInt(text, 10);
    if (!isNaN(value) && value > 0) {
      updateSetting('defaultTimeout', value);
    }
  }

  /**
   * Handle max persisted logs change.
   */
  function handleMaxPersistedChange(text: string): void {
    const value = parseInt(text, 10);
    if (!isNaN(value) && value > 0 && value <= 1000) {
      updateSetting('maxPersistedLogs', value);
    }
  }

  /**
   * Handle max entries selection.
   */
  function handleMaxEntriesSelect(value: MaxLogEntriesOption): void {
    setMaxLogEntries(value);
    setShowMaxEntriesDropdown(false);
  }

  /**
   * Handle feedback button press.
   */
  function handleFeedback(): void {
    Linking.openURL('mailto:feedback@netcheck.app?subject=NetCheck%20Feedback');
  }

  // Get app version from expo-constants
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const buildNumber =
    Constants.expoConfig?.ios?.buildNumber ??
    Constants.expoConfig?.android?.versionCode?.toString() ??
    '1';

  return (
    <Screen scroll padding>
      {/* Log Viewer Settings */}
      <Card title="Log Viewer" style={styles.card}>
        <ToggleRow
          label="Auto-scroll"
          description="Automatically scroll to new log entries"
          value={settings.autoScrollDefault}
          onValueChange={toggleAutoScroll}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <ToggleRow
          label="Show Hex by Default"
          description="Display binary data in hexadecimal format"
          value={settings.hexDisplayDefault}
          onValueChange={toggleHexDisplay}
        />
      </Card>

      {/* Storage Settings */}
      <Card title="Storage" style={styles.card}>
        {/* Max Log Entries Dropdown */}
        <View style={styles.dropdownContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Max Session Logs</Text>
          <TouchableOpacity
            style={[
              styles.dropdown,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => setShowMaxEntriesDropdown(!showMaxEntriesDropdown)}
            activeOpacity={0.7}
          >
            <Text style={[styles.dropdownText, { color: colors.text }]}>
              {settings.maxLogEntries} entries
            </Text>
            <Ionicons
              name={showMaxEntriesDropdown ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
          {showMaxEntriesDropdown && (
            <View
              style={[
                styles.dropdownMenu,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {MAX_ENTRIES_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.dropdownOption,
                    settings.maxLogEntries === option.value && {
                      backgroundColor: `${colors.primary}15`,
                    },
                  ]}
                  onPress={() => handleMaxEntriesSelect(option.value)}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      {
                        color:
                          settings.maxLogEntries === option.value ? colors.primary : colors.text,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                  {settings.maxLogEntries === option.value && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Text style={[styles.helperText, { color: colors.textSecondary }]}>
            Maximum logs to keep in current session
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <TextField
          label="Max Persisted Logs"
          value={String(settings.maxPersistedLogs)}
          onChangeText={handleMaxPersistedChange}
          keyboardType="number-pad"
          helperText="Maximum logs to save for history (1-1000)"
        />
      </Card>

      {/* Network Settings */}
      <Card title="Network" style={styles.card}>
        <TextField
          label="Default Timeout (ms)"
          value={String(settings.defaultTimeout)}
          onChangeText={handleTimeoutChange}
          keyboardType="number-pad"
          helperText="Default timeout for HTTP requests"
        />
      </Card>

      {/* Debug Settings */}
      <Card title="Debug" style={styles.card}>
        <ToggleRow
          label="Verbose Logging"
          description="Show detailed debug information in logs"
          value={settings.verboseLogging}
          onValueChange={(value) => updateSetting('verboseLogging', value)}
        />
      </Card>

      {/* About Section */}
      <Card title="About" style={styles.card}>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: colors.text }]}>Version</Text>
          <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>{appVersion}</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: colors.text }]}>Build</Text>
          <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>{buildNumber}</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: colors.text }]}>Platform</Text>
          <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>
            {Constants.platform?.ios ? 'iOS' : Constants.platform?.android ? 'Android' : 'Web'}
          </Text>
        </View>

        <PrimaryButton
          title="Send Feedback"
          variant="secondary"
          onPress={handleFeedback}
          style={styles.feedbackButton}
        />
      </Card>

      {/* Actions */}
      <Card title="Actions" style={styles.card}>
        <PrimaryButton
          title="Reset Settings"
          variant="secondary"
          onPress={resetSettings}
          style={styles.actionButton}
        />
        <PrimaryButton
          title="Clear All Data"
          variant="destructive"
          onPress={clearAllData}
          style={styles.actionButton}
        />
      </Card>

      {/* Footer */}
      <View style={styles.footer}>
        <Ionicons name="heart" size={16} color={colors.textSecondary} />
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Made with React Native & Expo
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.lg,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.md,
  },
  label: {
    ...typography.subhead,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  dropdownContainer: {
    marginBottom: spacing.md,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  dropdownText: {
    ...typography.body,
  },
  dropdownMenu: {
    marginTop: spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dropdownOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  dropdownOptionText: {
    ...typography.body,
  },
  helperText: {
    ...typography.caption1,
    marginTop: spacing.xs,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  aboutLabel: {
    ...typography.body,
  },
  aboutValue: {
    ...typography.body,
  },
  feedbackButton: {
    marginTop: spacing.md,
  },
  actionButton: {
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  footerText: {
    ...typography.caption1,
  },
});
