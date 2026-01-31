/**
 * HeadersEditor - HTTP headers key-value editor.
 *
 * Allows adding, editing, removing, and toggling HTTP headers.
 * Each header row has a key, value, and enabled toggle.
 */

import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HttpHeader } from '@/types';
import { getColors, spacing, typography, borderRadius } from '@/components';

/**
 * Props for HeadersEditor component.
 */
export interface HeadersEditorProps {
  /** Current headers array */
  headers: HttpHeader[];
  /** Callback when headers change */
  onChange: (headers: HttpHeader[]) => void;
  /** Disable editing */
  disabled?: boolean;
}

/**
 * Creates a new empty header.
 */
function createEmptyHeader(): HttpHeader {
  return { key: '', value: '', enabled: true };
}

/**
 * HTTP headers editor with add/remove functionality.
 */
export function HeadersEditor({
  headers,
  onChange,
  disabled = false,
}: HeadersEditorProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  /**
   * Update a specific header at index.
   */
  function updateHeader(index: number, updates: Partial<HttpHeader>): void {
    const newHeaders = [...headers];
    newHeaders[index] = { ...newHeaders[index], ...updates };
    onChange(newHeaders);
  }

  /**
   * Add a new empty header.
   */
  function addHeader(): void {
    onChange([...headers, createEmptyHeader()]);
  }

  /**
   * Remove header at index.
   */
  function removeHeader(index: number): void {
    const newHeaders = headers.filter((_, i) => i !== index);
    onChange(newHeaders);
  }

  /**
   * Toggle header enabled state.
   */
  function toggleHeader(index: number): void {
    updateHeader(index, { enabled: !headers[index].enabled });
  }

  return (
    <View style={styles.container}>
      {/* Header Rows */}
      {headers.map((header, index) => (
        <View
          key={index}
          style={[
            styles.row,
            { backgroundColor: colors.surface, borderColor: colors.border },
            !header.enabled && styles.rowDisabled,
          ]}
        >
          {/* Enable/Disable Toggle */}
          <Switch
            value={header.enabled}
            onValueChange={() => toggleHeader(index)}
            disabled={disabled}
            trackColor={{ false: colors.disabled, true: colors.primary }}
            thumbColor="#FFFFFF"
            style={styles.toggle}
          />

          {/* Key Input */}
          <TextInput
            style={[
              styles.input,
              styles.keyInput,
              { color: colors.text, borderColor: colors.border },
              !header.enabled && { color: colors.textSecondary },
            ]}
            value={header.key}
            onChangeText={(text) => updateHeader(index, { key: text })}
            placeholder="Header"
            placeholderTextColor={colors.textPlaceholder}
            editable={!disabled && header.enabled}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Value Input */}
          <TextInput
            style={[
              styles.input,
              styles.valueInput,
              { color: colors.text, borderColor: colors.border },
              !header.enabled && { color: colors.textSecondary },
            ]}
            value={header.value}
            onChangeText={(text) => updateHeader(index, { value: text })}
            placeholder="Value"
            placeholderTextColor={colors.textPlaceholder}
            editable={!disabled && header.enabled}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Remove Button */}
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeHeader(index)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Ionicons name="close-circle" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>
      ))}

      {/* Add Header Button */}
      <TouchableOpacity
        style={[styles.addButton, { borderColor: colors.primary }]}
        onPress={addHeader}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Ionicons name="add" size={20} color={colors.primary} />
        <Text style={[styles.addButtonText, { color: colors.primary }]}>Add Header</Text>
      </TouchableOpacity>

      {/* Header Count */}
      <Text style={[styles.countText, { color: colors.textSecondary }]}>
        {headers.filter((h) => h.enabled && h.key.trim()).length} active header
        {headers.filter((h) => h.enabled && h.key.trim()).length !== 1 ? 's' : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    gap: spacing.xs,
  },
  rowDisabled: {
    opacity: 0.6,
  },
  toggle: {
    transform: [{ scale: 0.8 }],
  },
  input: {
    ...typography.body,
    fontSize: 14,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  keyInput: {
    flex: 1,
    minWidth: 80,
  },
  valueInput: {
    flex: 2,
  },
  removeButton: {
    padding: spacing.xs,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: spacing.xs,
  },
  addButtonText: {
    ...typography.subhead,
    fontWeight: '500',
  },
  countText: {
    ...typography.caption1,
    textAlign: 'center',
  },
});

export default HeadersEditor;
