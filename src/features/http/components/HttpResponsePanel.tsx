/**
 * HttpResponsePanel - HTTP response display component.
 *
 * Shows response status, duration, headers, and body with:
 * - Color-coded status badge
 * - Collapsible headers section
 * - JSON pretty-printing
 * - Response size limiting (200KB max display)
 * - Copy/Clear buttons
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { HttpResponse } from '@/types';
import { getColors, spacing, typography, borderRadius } from '@/components';
import { formatBytes, formatDuration } from '@/lib';

/**
 * Props for HttpResponsePanel component.
 */
export interface HttpResponsePanelProps {
  /** Response data (null if no response yet) */
  response: HttpResponse | null;
  /** Error message (if request failed) */
  error: string | null;
  /** Whether request is loading */
  isLoading?: boolean;
  /** Callback to clear response */
  onClear?: () => void;
}

/** Maximum body size to display (200KB) */
const MAX_DISPLAY_SIZE = 200 * 1024;

/**
 * Tries to parse and pretty-print JSON.
 */
function tryPrettyPrintJson(text: string): { formatted: string; isJson: boolean } {
  try {
    const parsed = JSON.parse(text);
    return { formatted: JSON.stringify(parsed, null, 2), isJson: true };
  } catch {
    return { formatted: text, isJson: false };
  }
}

/**
 * Get status color based on HTTP status code.
 */
function getStatusColor(status: number, colors: ReturnType<typeof getColors>): string {
  if (status >= 200 && status < 300) return colors.success;
  if (status >= 300 && status < 400) return colors.warning;
  if (status >= 400 && status < 500) return colors.error;
  if (status >= 500) return '#9B59B6'; // Purple for server errors
  return colors.textSecondary;
}

/**
 * HTTP response display panel.
 */
export function HttpResponsePanel({
  response,
  error,
  isLoading = false,
  onClear,
}: HttpResponsePanelProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const [showHeaders, setShowHeaders] = useState(false);
  const [showFullBody, setShowFullBody] = useState(false);

  // Process response body
  const { displayBody, isJson, isTruncated } = useMemo(() => {
    if (!response) {
      return { displayBody: '', isJson: false, isTruncated: false };
    }

    const bodyText = response.body || '';
    const truncated = bodyText.length > MAX_DISPLAY_SIZE && !showFullBody;
    const textToFormat = truncated ? bodyText.substring(0, MAX_DISPLAY_SIZE) : bodyText;

    const { formatted, isJson: jsonDetected } = tryPrettyPrintJson(textToFormat);

    return {
      displayBody: truncated ? formatted + '\n\n... (truncated)' : formatted,
      isJson: jsonDetected,
      isTruncated: truncated,
    };
  }, [response, showFullBody]);

  /**
   * Copy response body to clipboard.
   */
  async function copyBody(): Promise<void> {
    if (!response?.body) return;
    try {
      await Clipboard.setStringAsync(response.body);
      Alert.alert('Copied', 'Response body copied to clipboard');
    } catch (err) {
      Alert.alert('Error', 'Failed to copy to clipboard');
    }
  }

  /**
   * Copy response headers to clipboard.
   */
  async function copyHeaders(): Promise<void> {
    if (!response?.headers) return;
    const headersText = Object.entries(response.headers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
    try {
      await Clipboard.setStringAsync(headersText);
      Alert.alert('Copied', 'Response headers copied to clipboard');
    } catch (err) {
      Alert.alert('Error', 'Failed to copy to clipboard');
    }
  }

  // Error state
  if (error) {
    return (
      <View style={styles.container}>
        <View style={[styles.errorBanner, { backgroundColor: `${colors.error}15` }]}>
          <Ionicons name="alert-circle" size={24} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
        {onClear && (
          <TouchableOpacity
            style={[styles.clearButton, { borderColor: colors.border }]}
            onPress={onClear}
          >
            <Text style={[styles.clearButtonText, { color: colors.textSecondary }]}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // Empty state
  if (!response) {
    return (
      <View style={styles.emptyState}>
        <Ionicons name="cloud-download-outline" size={48} color={colors.textSecondary} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {isLoading ? 'Sending request...' : 'Send a request to see the response'}
        </Text>
      </View>
    );
  }

  const statusColor = getStatusColor(response.status, colors);
  const headerCount = Object.keys(response.headers).length;

  return (
    <View style={styles.container}>
      {/* Status Row */}
      <View style={styles.statusRow}>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
          <Text style={[styles.statusCode, { color: statusColor }]}>{response.status}</Text>
          <Text style={[styles.statusText, { color: statusColor }]}>{response.statusText}</Text>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {formatDuration(response.duration)}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="document-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {formatBytes(response.size)}
            </Text>
          </View>
        </View>
      </View>

      {/* Headers Section (Collapsible) */}
      <TouchableOpacity
        style={[styles.sectionHeader, { borderColor: colors.border }]}
        onPress={() => setShowHeaders(!showHeaders)}
        activeOpacity={0.7}
      >
        <View style={styles.sectionTitleRow}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Headers</Text>
          <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.countText}>{headerCount}</Text>
          </View>
        </View>
        <Ionicons
          name={showHeaders ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {showHeaders && (
        <View style={[styles.headersContainer, { backgroundColor: colors.surface }]}>
          {Object.entries(response.headers).map(([key, value]) => (
            <View key={key} style={styles.headerRow}>
              <Text style={[styles.headerKey, { color: colors.primary }]}>{key}</Text>
              <Text style={[styles.headerValue, { color: colors.text }]} numberOfLines={2}>
                {value}
              </Text>
            </View>
          ))}
          <TouchableOpacity style={styles.copyHeadersButton} onPress={copyHeaders}>
            <Ionicons name="copy-outline" size={16} color={colors.primary} />
            <Text style={[styles.copyHeadersText, { color: colors.primary }]}>Copy Headers</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Body Section */}
      <View style={styles.bodySection}>
        <View style={styles.bodyHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Body</Text>
          {isJson && (
            <View style={[styles.jsonBadge, { backgroundColor: colors.success }]}>
              <Text style={styles.jsonBadgeText}>JSON</Text>
            </View>
          )}
        </View>

        <ScrollView
          style={[
            styles.bodyContainer,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          nestedScrollEnabled
          showsVerticalScrollIndicator
        >
          <Text style={[styles.bodyText, { color: colors.text }, isJson && styles.bodyTextMono]}>
            {displayBody || '(empty response)'}
          </Text>
        </ScrollView>

        {isTruncated && (
          <TouchableOpacity
            style={[styles.showMoreButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowFullBody(true)}
          >
            <Text style={styles.showMoreText}>Show Full Response</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: `${colors.primary}15` }]}
          onPress={copyBody}
          activeOpacity={0.7}
        >
          <Ionicons name="copy-outline" size={18} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.primary }]}>Copy Body</Text>
        </TouchableOpacity>
        {onClear && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: `${colors.error}15` }]}
            onPress={onClear}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={18} color={colors.error} />
            <Text style={[styles.actionButtonText, { color: colors.error }]}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.md,
  },
  emptyText: {
    ...typography.body,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  errorText: {
    ...typography.body,
    flex: 1,
  },
  clearButton: {
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  clearButtonText: {
    ...typography.subhead,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  statusCode: {
    ...typography.title3,
    fontWeight: '700',
  },
  statusText: {
    ...typography.subhead,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.caption1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.headline,
  },
  countBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  countText: {
    ...typography.caption2,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headersContainer: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  headerRow: {
    paddingVertical: spacing.xs,
  },
  headerKey: {
    ...typography.caption1,
    fontWeight: '600',
  },
  headerValue: {
    ...typography.body,
    fontSize: 14,
  },
  copyHeadersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  copyHeadersText: {
    ...typography.caption1,
    fontWeight: '500',
  },
  bodySection: {
    gap: spacing.sm,
  },
  bodyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  jsonBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  jsonBadgeText: {
    ...typography.caption2,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  bodyContainer: {
    maxHeight: 300,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  bodyText: {
    ...typography.body,
    lineHeight: 20,
  },
  bodyTextMono: {
    fontFamily: 'monospace',
    fontSize: 13,
  },
  showMoreButton: {
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
  },
  showMoreText: {
    ...typography.subhead,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  actionButtonText: {
    ...typography.subhead,
    fontWeight: '500',
  },
});

export default HttpResponsePanel;
