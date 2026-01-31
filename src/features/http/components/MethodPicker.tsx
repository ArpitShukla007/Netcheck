/**
 * MethodPicker - HTTP method selector component.
 *
 * Provides a dropdown-style picker for selecting HTTP methods
 * with color-coding based on method type.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  useColorScheme,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HttpMethod } from '@/types';
import { getColors, spacing, typography, borderRadius } from '@/components';

/**
 * Props for MethodPicker component.
 */
export interface MethodPickerProps {
  /** Currently selected method */
  value: HttpMethod;
  /** Callback when method changes */
  onChange: (method: HttpMethod) => void;
  /** Disable the picker */
  disabled?: boolean;
}

/**
 * All available HTTP methods.
 */
const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

/**
 * Color mapping for HTTP methods.
 */
function getMethodColor(method: HttpMethod, colors: ReturnType<typeof getColors>): string {
  switch (method) {
    case 'GET':
      return colors.success;
    case 'POST':
      return colors.warning;
    case 'PUT':
      return colors.info;
    case 'PATCH':
      return '#9B59B6'; // Purple
    case 'DELETE':
      return colors.error;
    case 'HEAD':
    case 'OPTIONS':
      return colors.textSecondary;
    default:
      return colors.primary;
  }
}

/**
 * HTTP method picker with dropdown modal.
 */
export function MethodPicker({
  value,
  onChange,
  disabled = false,
}: MethodPickerProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);
  const [modalVisible, setModalVisible] = useState(false);

  const methodColor = getMethodColor(value, colors);

  /**
   * Handle method selection.
   */
  function handleSelect(method: HttpMethod): void {
    onChange(method);
    setModalVisible(false);
  }

  return (
    <>
      {/* Trigger Button */}
      <TouchableOpacity
        style={[
          styles.trigger,
          {
            backgroundColor: `${methodColor}15`,
            borderColor: methodColor,
          },
        ]}
        onPress={() => setModalVisible(true)}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text style={[styles.triggerText, { color: methodColor }]}>{value}</Text>
        <Ionicons name="chevron-down" size={16} color={methodColor} />
      </TouchableOpacity>

      {/* Dropdown Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <View style={[styles.dropdown, { backgroundColor: colors.surface }]}>
            <Text style={[styles.dropdownTitle, { color: colors.text }]}>Select Method</Text>
            {HTTP_METHODS.map((method) => {
              const color = getMethodColor(method, colors);
              const isSelected = method === value;
              return (
                <TouchableOpacity
                  key={method}
                  style={[styles.option, isSelected && { backgroundColor: `${color}15` }]}
                  onPress={() => handleSelect(method)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.methodBadge, { backgroundColor: `${color}20` }]}>
                    <Text style={[styles.methodText, { color }]}>{method}</Text>
                  </View>
                  {isSelected && <Ionicons name="checkmark" size={20} color={colors.primary} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    gap: spacing.xs,
    minWidth: 90,
  },
  triggerText: {
    ...typography.subhead,
    fontWeight: '700',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  dropdown: {
    width: '100%',
    maxWidth: 300,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  dropdownTitle: {
    ...typography.headline,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  methodBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  methodText: {
    ...typography.subhead,
    fontWeight: '700',
  },
});

export default MethodPicker;
