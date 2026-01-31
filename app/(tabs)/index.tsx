/**
 * Home screen - App overview and quick actions.
 *
 * This is the landing screen that provides:
 * - App introduction and overview
 * - Quick action buttons for common tasks
 * - Navigation hints to other tabs
 */

import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, PrimaryButton, getColors, spacing, typography } from '@/components';

/**
 * Quick action configuration.
 */
interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: '/(tabs)/http' | '/(tabs)/websocket' | '/(tabs)/history' | '/(tabs)/settings';
}

/**
 * Available quick actions.
 */
const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'http',
    title: 'HTTP Request',
    description: 'Test REST APIs with GET, POST, PUT, DELETE',
    icon: 'globe-outline',
    route: '/(tabs)/http',
  },
  {
    id: 'websocket',
    title: 'WebSocket',
    description: 'Connect to WebSocket servers',
    icon: 'git-network-outline',
    route: '/(tabs)/websocket',
  },
  {
    id: 'history',
    title: 'View History',
    description: 'Browse past requests and connections',
    icon: 'time-outline',
    route: '/(tabs)/history',
  },
];

/**
 * Home screen component.
 */
export default function HomeScreen(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);
  const router = useRouter();

  /**
   * Navigate to a quick action route.
   */
  function handleQuickAction(route: QuickAction['route']): void {
    router.push(route);
  }

  return (
    <Screen scroll padding>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
          <Ionicons name="pulse" size={32} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>NetCheck</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Network Testing toolkit for Debu Coder
        </Text>
      </View>

      {/* Description Card */}
      <Card style={styles.card}>
        <Text style={[styles.cardText, { color: colors.text }]}>
          Test HTTP endpoints, WebSocket connections, and monitor network activity. All requests are
          logged for easy debugging and analysis.
        </Text>
      </Card>

      {/* Quick Actions */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>

      {QUICK_ACTIONS.map((action) => (
        <Card key={action.id} style={styles.actionCard}>
          <View style={styles.actionContent}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.primary}15` }]}>
              <Ionicons name={action.icon} size={24} color={colors.primary} />
            </View>
            <View style={styles.actionText}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>{action.title}</Text>
              <Text style={[styles.actionDescription, { color: colors.textSecondary }]}>
                {action.description}
              </Text>
            </View>
          </View>
          <PrimaryButton
            title="Open"
            variant="secondary"
            onPress={() => handleQuickAction(action.route)}
            style={styles.actionButton}
          />
        </Card>
      ))}

      {/* Version Info */}
      <Text style={[styles.version, { color: colors.textSecondary }]}>Version 1.0.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.largeTitle,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
  },
  card: {
    marginBottom: spacing.lg,
  },
  cardText: {
    ...typography.body,
    lineHeight: 24,
  },
  sectionTitle: {
    ...typography.title3,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  actionCard: {
    marginBottom: spacing.md,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    ...typography.headline,
    marginBottom: spacing.xs,
  },
  actionDescription: {
    ...typography.subhead,
  },
  actionButton: {
    height: 40,
  },
  version: {
    ...typography.caption1,
    textAlign: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
});
