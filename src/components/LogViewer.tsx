/**
 * LogViewer component - Displays log entries with filtering and controls.
 *
 * Features:
 * - Virtualized FlatList for performance with large log sets
 * - AutoScroll toggle (auto-scrolls to bottom on new entries)
 * - HEX toggle (shows rawBytesHex when available)
 * - Source filter (All/HTTP/WS/System)
 * - Long-press to copy log text to clipboard
 * - Clear session button
 * - Friendly empty state
 * - Timestamps with relative formatting
 */

import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  useColorScheme,
  TouchableOpacity,
  Alert,
  ListRenderItem,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import {
  AppLogEntry,
  LogSource,
  getSourceLabel,
  getDirectionIcon,
  getDirectionColor,
  formatHex,
} from '@/types';
import { getColors, spacing, typography, borderRadius } from './theme';

// ============================================================================
// Types
// ============================================================================

/**
 * Props for LogViewer component.
 */
export interface LogViewerProps {
  /** Log entries to display */
  logs: AppLogEntry[];
  /** Whether to show the source filter buttons */
  showSourceFilter?: boolean;
  /** Callback when clear button is pressed */
  onClear?: () => void;
  /** Initial auto-scroll state (defaults to true) */
  initialAutoScroll?: boolean;
  /** Initial hex display state (defaults to false) */
  initialShowHex?: boolean;
  /** Title for empty state */
  emptyTitle?: string;
  /** Description for empty state */
  emptyDescription?: string;
}

/**
 * Source filter options.
 */
type SourceFilter = 'all' | LogSource;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Formats a timestamp for display.
 */
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

// ============================================================================
// Sub-components
// ============================================================================

/**
 * Empty state component shown when no logs match filter.
 */
function EmptyState({
  title,
  description,
  colors,
}: {
  title: string;
  description: string;
  colors: ReturnType<typeof getColors>;
}): React.JSX.Element {
  return (
    <View style={styles.emptyState}>
      <Ionicons name="document-text-outline" size={64} color={colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>{description}</Text>
    </View>
  );
}

/**
 * Filter button component.
 */
function FilterButton({
  label,
  isActive,
  onPress,
  colors,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
  colors: ReturnType<typeof getColors>;
}): React.JSX.Element {
  return (
    <TouchableOpacity
      style={[
        styles.filterButton,
        {
          backgroundColor: isActive ? colors.primary : colors.surface,
          borderColor: isActive ? colors.primary : colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.filterButtonText, { color: isActive ? '#FFFFFF' : colors.text }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/**
 * Toggle button for toolbar.
 */
function ToolbarToggle({
  icon,
  label,
  isActive,
  onPress,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  isActive: boolean;
  onPress: () => void;
  colors: ReturnType<typeof getColors>;
}): React.JSX.Element {
  return (
    <TouchableOpacity
      style={[
        styles.toolbarButton,
        {
          backgroundColor: isActive ? `${colors.primary}20` : 'transparent',
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={18} color={isActive ? colors.primary : colors.textSecondary} />
      <Text
        style={[
          styles.toolbarButtonText,
          { color: isActive ? colors.primary : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * LogViewer component for displaying and interacting with log entries.
 */
export function LogViewer({
  logs,
  showSourceFilter = true,
  onClear,
  initialAutoScroll = true,
  initialShowHex = false,
  emptyTitle = 'No Logs Yet',
  emptyDescription = 'Logs will appear here as you make requests',
}: LogViewerProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  // Refs
  const flatListRef = useRef<FlatList<AppLogEntry>>(null);

  // State
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [autoScroll, setAutoScroll] = useState(initialAutoScroll);
  const [showHex, setShowHex] = useState(initialShowHex);

  // Filter logs by source
  const filteredLogs = useMemo(() => {
    if (sourceFilter === 'all') {
      return logs;
    }
    return logs.filter((log) => log.source === sourceFilter);
  }, [logs, sourceFilter]);

  // Check if any logs have hex data
  const hasHexData = useMemo(() => {
    return filteredLogs.some((log) => log.rawBytesHex);
  }, [filteredLogs]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && filteredLogs.length > 0) {
      // Small delay to ensure list has rendered
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [filteredLogs.length, autoScroll]);

  /**
   * Copy log entry text to clipboard.
   */
  const copyToClipboard = useCallback(
    async (entry: AppLogEntry) => {
      const text = showHex && entry.rawBytesHex ? formatHex(entry.rawBytesHex) : entry.text;

      try {
        await Clipboard.setStringAsync(text);
        Alert.alert('Copied', 'Log entry copied to clipboard');
      } catch (error) {
        console.error('Failed to copy to clipboard:', error);
        Alert.alert('Error', 'Failed to copy to clipboard');
      }
    },
    [showHex]
  );

  /**
   * Handle clear button press.
   */
  const handleClear = useCallback(() => {
    if (onClear) {
      Alert.alert('Clear Logs', 'Are you sure you want to clear the current session logs?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: onClear },
      ]);
    }
  }, [onClear]);

  /**
   * Render a single log entry.
   */
  const renderLogEntry: ListRenderItem<AppLogEntry> = useCallback(
    ({ item: entry }) => {
      const directionColor = colors[getDirectionColor(entry.direction)];
      const displayText = showHex && entry.rawBytesHex ? formatHex(entry.rawBytesHex) : entry.text;

      return (
        <TouchableOpacity
          style={[styles.logEntry, { borderLeftColor: directionColor }]}
          onLongPress={() => copyToClipboard(entry)}
          activeOpacity={0.7}
          delayLongPress={500}
        >
          {/* Header: Source, Direction, Time */}
          <View style={styles.logHeader}>
            <View style={styles.logMeta}>
              <View style={[styles.sourceBadge, { backgroundColor: `${directionColor}20` }]}>
                <Text style={[styles.sourceText, { color: directionColor }]}>
                  {getSourceLabel(entry.source)}
                </Text>
              </View>
              <Ionicons
                name={getDirectionIcon(entry.direction) as keyof typeof Ionicons.glyphMap}
                size={14}
                color={directionColor}
                style={styles.directionIcon}
              />
            </View>
            <Text style={[styles.logTime, { color: colors.textSecondary }]}>
              {formatTime(entry.timestamp)}
            </Text>
          </View>

          {/* Log Text */}
          <Text
            style={[
              styles.logText,
              { color: colors.text },
              showHex && entry.rawBytesHex && styles.logTextMono,
            ]}
            numberOfLines={showHex ? undefined : 3}
          >
            {displayText}
          </Text>

          {/* Hex indicator */}
          {entry.rawBytesHex && !showHex && (
            <Text style={[styles.hexHint, { color: colors.textSecondary }]}>
              (hex data available)
            </Text>
          )}
        </TouchableOpacity>
      );
    },
    [colors, showHex, copyToClipboard]
  );

  /**
   * Key extractor for FlatList.
   */
  const keyExtractor = useCallback((item: AppLogEntry) => item.id, []);

  /**
   * Item separator component.
   */
  const ItemSeparator = useCallback(
    () => <View style={[styles.separator, { backgroundColor: colors.border }]} />,
    [colors.border]
  );

  return (
    <View style={styles.container}>
      {/* Source Filter */}
      {showSourceFilter && (
        <View style={styles.filterRow}>
          <FilterButton
            label="All"
            isActive={sourceFilter === 'all'}
            onPress={() => setSourceFilter('all')}
            colors={colors}
          />
          <FilterButton
            label="HTTP"
            isActive={sourceFilter === 'http'}
            onPress={() => setSourceFilter('http')}
            colors={colors}
          />
          <FilterButton
            label="WS"
            isActive={sourceFilter === 'websocket'}
            onPress={() => setSourceFilter('websocket')}
            colors={colors}
          />
          <FilterButton
            label="System"
            isActive={sourceFilter === 'system'}
            onPress={() => setSourceFilter('system')}
            colors={colors}
          />
        </View>
      )}

      {/* Toolbar */}
      <View style={[styles.toolbar, { borderBottomColor: colors.border }]}>
        <View style={styles.toolbarLeft}>
          <ToolbarToggle
            icon={autoScroll ? 'arrow-down-circle' : 'arrow-down-circle-outline'}
            label="Auto"
            isActive={autoScroll}
            onPress={() => setAutoScroll(!autoScroll)}
            colors={colors}
          />
          {hasHexData && (
            <ToolbarToggle
              icon={showHex ? 'code' : 'code-outline'}
              label="Hex"
              isActive={showHex}
              onPress={() => setShowHex(!showHex)}
              colors={colors}
            />
          )}
        </View>
        <View style={styles.toolbarRight}>
          <Text style={[styles.logCount, { color: colors.textSecondary }]}>
            {filteredLogs.length} {filteredLogs.length === 1 ? 'entry' : 'entries'}
          </Text>
          {onClear && filteredLogs.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={handleClear} activeOpacity={0.7}>
              <Ionicons name="trash-outline" size={18} color={colors.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Log List */}
      {filteredLogs.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} colors={colors} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={filteredLogs}
          renderItem={renderLogEntry}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={true}
          initialNumToRender={20}
          maxToRenderPerBatch={20}
          windowSize={10}
          removeClippedSubviews={true}
          onScrollBeginDrag={() => {
            // Disable auto-scroll when user manually scrolls
            if (autoScroll) {
              setAutoScroll(false);
            }
          }}
        />
      )}
    </View>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  filterButtonText: {
    ...typography.caption1,
    fontWeight: '600',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolbarLeft: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  toolbarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  toolbarButtonText: {
    ...typography.caption1,
    fontWeight: '500',
  },
  logCount: {
    ...typography.caption1,
  },
  clearButton: {
    padding: spacing.xs,
  },
  listContent: {
    paddingVertical: spacing.sm,
  },
  logEntry: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderLeftWidth: 3,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  logMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sourceBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  sourceText: {
    ...typography.caption2,
    fontWeight: '700',
  },
  directionIcon: {
    marginLeft: spacing.xs,
  },
  logTime: {
    ...typography.caption1,
  },
  logText: {
    ...typography.body,
    lineHeight: 20,
  },
  logTextMono: {
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
  },
  hexHint: {
    ...typography.caption2,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.lg,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    ...typography.title2,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyDescription: {
    ...typography.body,
    textAlign: 'center',
  },
});

export default LogViewer;
