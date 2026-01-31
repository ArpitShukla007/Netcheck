/**
 * History screen - Log history viewer.
 *
 * This screen displays persisted log history using the LogViewer component.
 * It provides:
 * - Full history of all logs (HTTP, WebSocket, System)
 * - Source filtering
 * - Clear history functionality
 *
 * The history is loaded from AsyncStorage on app start and updated
 * as new logs are added during the session.
 */

import React from 'react';
import { View, Text, StyleSheet, useColorScheme, ActivityIndicator } from 'react-native';
import { Screen, LogViewer, getColors, spacing, typography } from '@/components';
import { useLogs } from '@/hooks';
import { useSettings } from '@/hooks';

/**
 * History screen component.
 */
export default function HistoryScreen(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const { allLogs, isLoading, clearPersistedLogs } = useLogs();
  const { settings } = useSettings();

  // Show loading state while data initializes
  if (isLoading) {
    return (
      <Screen padding>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading history...
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Log Viewer */}
      <LogViewer
        logs={allLogs}
        showSourceFilter={true}
        onClear={clearPersistedLogs}
        initialAutoScroll={settings.autoScrollDefault}
        initialShowHex={settings.hexDisplayDefault}
        emptyTitle="No History"
        emptyDescription="Your HTTP requests and WebSocket connections will appear here as you use the app"
      />

      {/* Stats Footer */}
      {allLogs.length > 0 && (
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Showing {allLogs.length} of max {settings.maxPersistedLogs} persisted entries
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  footerText: {
    ...typography.caption1,
  },
});
