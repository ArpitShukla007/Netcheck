/**
 * Root layout for the NetCheck application.
 *
 * This is the main entry point for expo-router.
 * It wraps all screens with necessary providers:
 * - SafeAreaProvider for safe area insets
 * - AppProvider for global state management
 */

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme, ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useAppContext } from '@/context/AppContext';
import { getColors } from '@/components';

/**
 * Loading screen shown while app state initializes.
 */
function LoadingScreen(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  return (
    <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

/**
 * Inner layout that has access to AppContext.
 */
function RootLayoutInner(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const { state } = useAppContext();

  // Show loading screen while initializing
  if (!state.isInitialized) {
    return <LoadingScreen />;
  }

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

/**
 * Root layout component.
 * Provides global configuration and providers.
 */
export default function RootLayout(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootLayoutInner />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
