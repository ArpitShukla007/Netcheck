/**
 * TextField component - Text input with label.
 *
 * Provides a consistent text input with:
 * - Optional label
 * - Placeholder support
 * - Error state
 * - Secure text entry option
 * - Theme-aware styling
 *
 * @example
 * ```tsx
 * <TextField
 *   label="URL"
 *   value={url}
 *   onChangeText={setUrl}
 *   placeholder="https://api.example.com"
 * />
 * ```
 */

import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useColorScheme,
  ViewStyle,
  TextStyle,
  StyleProp,
  TextInputProps,
} from 'react-native';
import { getColors, spacing, borderRadius, typography } from './theme';

/**
 * Props for the TextField component.
 */
export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  /** Input label */
  label?: string;
  /** Current text value */
  value: string;
  /** Text change handler */
  onChangeText: (text: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Error message to display */
  error?: string;
  /** Helper text below input */
  helperText?: string;
  /** Container style overrides */
  containerStyle?: StyleProp<ViewStyle>;
  /** Input style overrides */
  inputStyle?: StyleProp<TextStyle>;
  /** Enable multiline input */
  multiline?: boolean;
  /** Number of lines for multiline */
  numberOfLines?: number;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Text input component with label and error support.
 */
export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  containerStyle,
  inputStyle,
  multiline = false,
  numberOfLines = 1,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
  autoCorrect = false,
  testID,
  ...restProps
}: TextFieldProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const hasError = Boolean(error);

  const inputContainerStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderColor: hasError ? colors.error : colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
  };

  const textInputStyle = {
    color: colors.text,
    minHeight: multiline ? numberOfLines * 22 + spacing.lg : undefined,
  };

  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <View style={[styles.inputContainer, inputContainerStyle]}>
        <TextInput
          style={[styles.input, textInputStyle, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textPlaceholder}
          multiline={multiline}
          numberOfLines={numberOfLines}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={label}
          accessibilityHint={placeholder}
          {...restProps}
        />
      </View>

      {(error || helperText) && (
        <Text
          style={[styles.helperText, { color: hasError ? colors.error : colors.textSecondary }]}
        >
          {error ?? helperText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.subhead,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  inputContainer: {
    overflow: 'hidden',
  },
  input: {
    ...typography.body,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  helperText: {
    ...typography.caption1,
    marginTop: spacing.xs,
  },
});

export default TextField;
