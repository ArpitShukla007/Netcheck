/**
 * HttpRequestForm - Combined HTTP request configuration form.
 *
 * Integrates URL input, method picker, headers editor, and body editor
 * with validation and a send button.
 */

import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HttpMethod, HttpHeader } from '@/types';
import {
  TextField,
  PrimaryButton,
  ToggleRow,
  getColors,
  spacing,
  typography,
  borderRadius,
} from '@/components';
import { httpClient } from '@/lib';
import { MethodPicker } from './MethodPicker';
import { HeadersEditor } from './HeadersEditor';

/**
 * Props for HttpRequestForm component.
 */
export interface HttpRequestFormProps {
  /** Current URL */
  url: string;
  /** URL change handler */
  onUrlChange: (url: string) => void;
  /** Current HTTP method */
  method: HttpMethod;
  /** Method change handler */
  onMethodChange: (method: HttpMethod) => void;
  /** Current headers */
  headers: HttpHeader[];
  /** Headers change handler */
  onHeadersChange: (headers: HttpHeader[]) => void;
  /** Current body */
  body: string;
  /** Body change handler */
  onBodyChange: (body: string) => void;
  /** Follow redirects toggle */
  followRedirects: boolean;
  /** Follow redirects change handler */
  onFollowRedirectsChange: (value: boolean) => void;
  /** Whether request is loading */
  isLoading: boolean;
  /** Send request handler */
  onSend: () => void;
}

/**
 * Methods that support request body.
 */
const BODY_METHODS: HttpMethod[] = ['POST', 'PUT', 'PATCH'];

/**
 * HTTP request configuration form.
 */
export function HttpRequestForm({
  url,
  onUrlChange,
  method,
  onMethodChange,
  headers,
  onHeadersChange,
  body,
  onBodyChange,
  followRedirects,
  onFollowRedirectsChange,
  isLoading,
  onSend,
}: HttpRequestFormProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const [showHeaders, setShowHeaders] = useState(false);

  // URL validation
  const urlError = useMemo(() => {
    if (!url.trim()) return null;
    if (!httpClient.isValidUrl(url.trim())) {
      return 'Please enter a valid URL (e.g., https://api.example.com)';
    }
    return null;
  }, [url]);

  // Can send request?
  const canSend = url.trim() && !urlError && !isLoading;

  // Show body editor for methods that support it
  const showBody = BODY_METHODS.includes(method);

  // Count active headers
  const activeHeaderCount = headers.filter((h) => h.enabled && h.key.trim()).length;

  return (
    <View style={styles.container}>
      {/* URL and Method Row */}
      <View style={styles.urlRow}>
        <MethodPicker value={method} onChange={onMethodChange} disabled={isLoading} />
        <View style={styles.urlInputContainer}>
          <TextField
            value={url}
            onChangeText={onUrlChange}
            placeholder="https://api.example.com/endpoint"
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            error={urlError ?? undefined}
            containerStyle={styles.urlInput}
            editable={!isLoading}
          />
        </View>
      </View>

      {/* Headers Section (Collapsible) */}
      <TouchableOpacity
        style={[styles.sectionToggle, { borderColor: colors.border }]}
        onPress={() => setShowHeaders(!showHeaders)}
        activeOpacity={0.7}
      >
        <View style={styles.sectionToggleLeft}>
          <Ionicons name="list-outline" size={18} color={colors.textSecondary} />
          <Text style={[styles.sectionToggleText, { color: colors.text }]}>Headers</Text>
          {activeHeaderCount > 0 && (
            <View style={[styles.headerBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.headerBadgeText}>{activeHeaderCount}</Text>
            </View>
          )}
        </View>
        <Ionicons
          name={showHeaders ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {showHeaders && (
        <View style={styles.headersSection}>
          <HeadersEditor headers={headers} onChange={onHeadersChange} disabled={isLoading} />
        </View>
      )}

      {/* Body Editor (for POST, PUT, PATCH) */}
      {showBody && (
        <View style={styles.bodySection}>
          <TextField
            label="Request Body"
            value={body}
            onChangeText={onBodyChange}
            placeholder='{"key": "value"}'
            multiline
            numberOfLines={6}
            editable={!isLoading}
          />
        </View>
      )}

      {/* Options */}
      <View style={[styles.optionsSection, { borderColor: colors.border }]}>
        <ToggleRow
          label="Follow Redirects"
          description="Note: fetch() follows redirects by default"
          value={followRedirects}
          onValueChange={onFollowRedirectsChange}
          disabled={isLoading}
        />
      </View>

      {/* Send Button */}
      <PrimaryButton
        title={isLoading ? 'Sending...' : 'Send Request'}
        onPress={onSend}
        loading={isLoading}
        disabled={!canSend}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  urlInputContainer: {
    flex: 1,
  },
  urlInput: {
    marginBottom: 0,
  },
  sectionToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sectionToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionToggleText: {
    ...typography.body,
    fontWeight: '500',
  },
  headerBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  headerBadgeText: {
    ...typography.caption2,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headersSection: {
    paddingTop: spacing.sm,
  },
  bodySection: {
    paddingTop: spacing.sm,
  },
  optionsSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
  },
});

export default HttpRequestForm;
