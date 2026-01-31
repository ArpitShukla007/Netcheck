/**
 * WsMessageInput - WebSocket message input component.
 *
 * Provides message input with:
 * - Multiline text input
 * - Send button
 * - CRLF toggle (converts \n to \r\n)
 * - Character count
 */

import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { TextField, PrimaryButton, ToggleRow, getColors, spacing, typography } from '@/components';

/**
 * Props for WsMessageInput component.
 */
export interface WsMessageInputProps {
  /** Current message text */
  message: string;
  /** Message change handler */
  onMessageChange: (message: string) => void;
  /** CRLF toggle state */
  addCrlf: boolean;
  /** CRLF toggle handler */
  onCrlfChange: (value: boolean) => void;
  /** Whether connected (enables/disables send) */
  isConnected: boolean;
  /** Send message handler */
  onSend: () => void;
}

/**
 * WebSocket message input with CRLF toggle.
 */
export function WsMessageInput({
  message,
  onMessageChange,
  addCrlf,
  onCrlfChange,
  isConnected,
  onSend,
}: WsMessageInputProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const canSend = isConnected && message.trim().length > 0;
  const charCount = message.length;

  return (
    <View style={styles.container}>
      {/* Message Input */}
      <TextField
        label="Message"
        value={message}
        onChangeText={onMessageChange}
        placeholder="Enter message to send"
        multiline
        numberOfLines={4}
        editable={isConnected}
      />

      {/* Character Count */}
      <Text style={[styles.charCount, { color: colors.textSecondary }]}>
        {charCount} character{charCount !== 1 ? 's' : ''}
      </Text>

      {/* CRLF Toggle */}
      <ToggleRow
        label="Add CRLF"
        description="Convert line endings to \r\n before sending"
        value={addCrlf}
        onValueChange={onCrlfChange}
        disabled={!isConnected}
      />

      {/* Send Button */}
      <PrimaryButton title="Send" onPress={onSend} disabled={!canSend} />

      {/* Connection Hint */}
      {!isConnected && (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Connect to a WebSocket server to send messages
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  charCount: {
    ...typography.caption1,
    textAlign: 'right',
    marginTop: -spacing.sm,
  },
  hint: {
    ...typography.caption1,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default WsMessageInput;
