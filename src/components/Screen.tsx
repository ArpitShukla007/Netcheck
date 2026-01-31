/**
 * Screen component - Safe area wrapper with optional scrolling.
 *
 * Provides consistent screen layout with:
 * - Safe area insets handling
 * - Optional scrolling
 * - Consistent padding
 * - Theme-aware background
 *
 * @example
 * ```tsx
 * <Screen scroll padding>
 *   <Text>Content here</Text>
 * </Screen>
 * ```
 */

import React from 'react';
import { View, ScrollView, StyleSheet, useColorScheme, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getColors, spacing } from './theme';

/**
 * Props for the Screen component.
 */
export interface ScreenProps {
  /** Child components to render */
  children: React.ReactNode;
  /** Enable vertical scrolling */
  scroll?: boolean;
  /** Apply standard horizontal padding */
  padding?: boolean;
  /** Additional style overrides */
  style?: StyleProp<ViewStyle>;
  /** Content container style (for ScrollView) */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Safe area edges to respect. Defaults to all. */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  /** Test ID for testing */
  testID?: string;
}

/**
 * Screen wrapper component with safe area and optional scroll.
 */
export function Screen({
  children,
  scroll = false,
  padding = true,
  style,
  contentContainerStyle,
  edges = ['top', 'bottom', 'left', 'right'],
  testID,
}: ScreenProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
  };

  const contentStyle: ViewStyle = {
    flex: scroll ? undefined : 1,
    paddingHorizontal: padding ? spacing.lg : 0,
  };

  const scrollContentStyle: ViewStyle = {
    flexGrow: 1,
    paddingHorizontal: padding ? spacing.lg : 0,
    paddingBottom: spacing.lg,
  };

  if (scroll) {
    return (
      <SafeAreaView style={[containerStyle, style]} edges={edges} testID={testID}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[scrollContentStyle, contentContainerStyle]}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[containerStyle, style]} edges={edges} testID={testID}>
      <View style={[contentStyle, contentContainerStyle]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
});

export default Screen;
