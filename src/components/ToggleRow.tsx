/**
 * ToggleRow component - Label with switch toggle.
 *
 * Provides a consistent toggle row with:
 * - Label text
 * - Optional description
 * - Switch control
 * - Theme-aware styling
 *
 * @example
 * ```tsx
 * <ToggleRow
 *   label="Verbose Logging"
 *   description="Show detailed log information"
 *   value={verbose}
 *   onValueChange={setVerbose}
 * />
 * ```
 */

import React from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  useColorScheme,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
} from 'react-native';
import { getColors, spacing, typography } from './theme';

/**
 * Props for the ToggleRow component.
 */
export interface ToggleRowProps {
  /** Main label text */
  label: string;
  /** Current toggle value */
  value: boolean;
  /** Value change handler */
  onValueChange: (value: boolean) => void;
  /** Optional description text */
  description?: string;
  /** Disable toggle interaction */
  disabled?: boolean;
  /** Container style overrides */
  style?: StyleProp<ViewStyle>;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Toggle row component with label and switch.
 */
export function ToggleRow({
  label,
  value,
  onValueChange,
  description,
  disabled = false,
  style,
  testID,
}: ToggleRowProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  /**
   * Handle row press to toggle value.
   */
  function handlePress(): void {
    if (!disabled) {
      onValueChange(!value);
    }
  }

  const labelColor = disabled ? colors.textSecondary : colors.text;

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
      testID={testID}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={label}
      accessibilityHint={description}
    >
      <View style={styles.textContainer}>
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        {description && (
          <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
        )}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{
          false: colors.disabled,
          true: colors.primary,
        }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={colors.disabled}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    minHeight: 44, // Minimum touch target
  },
  textContainer: {
    flex: 1,
    marginRight: spacing.lg,
  },
  label: {
    ...typography.body,
  },
  description: {
    ...typography.caption1,
    marginTop: spacing.xs,
  },
});

export default ToggleRow;
