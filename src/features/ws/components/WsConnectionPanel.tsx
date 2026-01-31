/**
 * WsConnectionPanel - WebSocket connection controls.
 *
 * Provides URL input, connect/disconnect buttons, and status display.
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WsConnectionState } from '@/types';
import {
  TextField,
  PrimaryButton,
  getColors,
  spacing,
  typography,
  borderRadius,
} from '@/components';
import { isValidWsUrl } from '../types';

/**
 * Props for WsConnectionPanel component.
 */
export interface WsConnectionPanelProps {
  /** Current URL */
  url: string;
  /** URL change handler */
  onUrlChange: (url: string) => void;
  /** Current connection state */
  connectionState: WsConnectionState;
  /** Error message (if any) */
  error: string | null;
  /** Connect handler */
  onConnect: () => void;
  /** Disconnect handler */
  onDisconnect: () => void;
}

/**
 * Connection state display configuration.
 */
const STATE_CONFIG: Record<
  WsConnectionState,
  { label: string; color: 'success' | 'warning' | 'error' | 'textSecondary'; icon: string }
> = {
  disconnected: { label: 'Disconnected', color: 'textSecondary', icon: 'ellipse-outline' },
  connecting: { label: 'Connecting...', color: 'warning', icon: 'sync-outline' },
  connected: { label: 'Connected', color: 'success', icon: 'checkmark-circle' },
  error: { label: 'Error', color: 'error', icon: 'alert-circle' },
};

/**
 * WebSocket connection panel with URL input and controls.
 */
export function WsConnectionPanel({
  url,
  onUrlChange,
  connectionState,
  error,
  onConnect,
  onDisconnect,
}: WsConnectionPanelProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const stateConfig = STATE_CONFIG[connectionState];
  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';

  // URL validation
  const urlError = useMemo(() => {
    if (!url.trim()) return null;
    if (!isValidWsUrl(url.trim())) {
      return 'Please enter a valid WebSocket URL (ws:// or wss://)';
    }
    return null;
  }, [url]);

  // Can connect?
  const canConnect = url.trim() && !urlError && !isConnected && !isConnecting;

  return (
    <View style={styles.container}>
      {/* Status Badge */}
      <View style={styles.statusRow}>
        <Text style={[styles.label, { color: colors.text }]}>Status</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${colors[stateConfig.color]}15` }]}>
          <Ionicons
            name={stateConfig.icon as keyof typeof Ionicons.glyphMap}
            size={16}
            color={colors[stateConfig.color]}
          />
          <Text style={[styles.statusText, { color: colors[stateConfig.color] }]}>
            {stateConfig.label}
          </Text>
        </View>
      </View>

      {/* Error Display */}
      {error && connectionState === 'error' && (
        <View style={[styles.errorBanner, { backgroundColor: `${colors.error}15` }]}>
          <Ionicons name="alert-circle" size={18} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      )}

      {/* URL Input */}
      <TextField
        label="WebSocket URL"
        value={url}
        onChangeText={onUrlChange}
        placeholder="wss://ws.postman-echo.com/raw"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        error={urlError ?? undefined}
        editable={!isConnected && !isConnecting}
        helperText="Use ws:// for unencrypted or wss:// for encrypted connections"
      />

      {/* Connect/Disconnect Button */}
      {isConnected ? (
        <PrimaryButton title="Disconnect" variant="destructive" onPress={onDisconnect} />
      ) : (
        <PrimaryButton
          title={isConnecting ? 'Connecting...' : 'Connect'}
          onPress={onConnect}
          loading={isConnecting}
          disabled={!canConnect}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    ...typography.body,
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  statusText: {
    ...typography.subhead,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  errorText: {
    ...typography.body,
    fontSize: 14,
    flex: 1,
  },
});

export default WsConnectionPanel;
