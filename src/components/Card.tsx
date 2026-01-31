/**
 * Card component - Elevated container for grouping content.
 *
 * Provides a consistent card appearance with:
 * - Theme-aware background and border
 * - Optional title
 * - Subtle shadow elevation
 * - Consistent padding
 *
 * @example
 * ```tsx
 * <Card title="Request Details">
 *   <Text>Card content here</Text>
 * </Card>
 * ```
 */

import React from 'react';
import { View, Text, StyleSheet, useColorScheme, ViewStyle, StyleProp } from 'react-native';
import { getColors, spacing, borderRadius, shadows, typography } from './theme';

/**
 * Props for the Card component.
 */
export interface CardProps {
  /** Child components to render */
  children: React.ReactNode;
  /** Optional card title */
  title?: string;
  /** Additional style overrides */
  style?: StyleProp<ViewStyle>;
  /** Remove default padding */
  noPadding?: boolean;
  /** Test ID for testing */
  testID?: string;
}

/**
 * Card container component with optional title.
 */
export function Card({
  children,
  title,
  style,
  noPadding = false,
  testID,
}: CardProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const cardStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.sm,
  };

  const contentStyle: ViewStyle = {
    padding: noPadding ? 0 : spacing.lg,
  };

  return (
    <View style={[cardStyle, style]} testID={testID}>
      {title && (
        <View style={[styles.titleContainer, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        </View>
      )}
      <View style={contentStyle}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    ...typography.headline,
  },
});

export default Card;
