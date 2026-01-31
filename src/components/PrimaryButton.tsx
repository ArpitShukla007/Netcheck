/**
 * PrimaryButton component - Main action button.
 *
 * Provides a consistent button appearance with:
 * - Theme-aware styling
 * - Loading state with spinner
 * - Disabled state handling
 * - Accessible touch feedback
 *
 * @example
 * ```tsx
 * <PrimaryButton
 *   title="Send Request"
 *   onPress={handleSend}
 *   loading={isLoading}
 * />
 * ```
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  useColorScheme,
  ActivityIndicator,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { getColors, spacing, borderRadius, typography } from './theme';

/**
 * Props for the PrimaryButton component.
 */
export interface PrimaryButtonProps {
  /** Button label text */
  title: string;
  /** Press handler */
  onPress: () => void;
  /** Show loading spinner and disable interaction */
  loading?: boolean;
  /** Disable button interaction */
  disabled?: boolean;
  /** Additional style overrides */
  style?: StyleProp<ViewStyle>;
  /** Use secondary (outline) variant */
  variant?: 'primary' | 'secondary' | 'destructive';
  /** Test ID for testing */
  testID?: string;
  /** Accessibility label */
  accessibilityLabel?: string;
}

/**
 * Primary action button component.
 */
export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
  variant = 'primary',
  testID,
  accessibilityLabel,
}: PrimaryButtonProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const isDisabled = disabled || loading;

  /**
   * Get background color based on variant and state.
   */
  function getBackgroundColor(): string {
    if (isDisabled) {
      return colors.disabled;
    }

    switch (variant) {
      case 'secondary':
        return 'transparent';
      case 'destructive':
        return colors.error;
      default:
        return colors.primary;
    }
  }

  /**
   * Get text color based on variant and state.
   */
  function getTextColor(): string {
    if (isDisabled) {
      return colorScheme === 'dark' ? colors.textSecondary : '#FFFFFF';
    }

    switch (variant) {
      case 'secondary':
        return colors.primary;
      default:
        return '#FFFFFF';
    }
  }

  /**
   * Get border color for secondary variant.
   */
  function getBorderColor(): string {
    if (isDisabled) {
      return colors.disabled;
    }
    return variant === 'secondary' ? colors.primary : 'transparent';
  }

  const buttonStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    borderWidth: variant === 'secondary' ? 1 : 0,
    borderColor: getBorderColor(),
  };

  return (
    <TouchableOpacity
      style={[styles.button, buttonStyle, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      testID={testID}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  text: {
    ...typography.headline,
  },
});

export default PrimaryButton;
