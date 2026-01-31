/**
 * WsMessageList - WebSocket message display component.
 *
 * Displays sent/received messages with:
 * - Direction indicators
 * - Timestamps
 * - HEX view toggle
 * - AutoScroll toggle
 * - Clear button
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Alert,
  ListRenderItem,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { WsMessage, stringToHex, formatHex } from '@/types';
import { getColors, spacing, typography, borderRadius } from '@/components';

/**
 * Props for WsMessageList component.
 */
export interface WsMessageListProps {
  /** Messages to display */
  messages: WsMessage[];
  /** Initial auto-scroll state */
  initialAutoScroll?: boolean;
  /** Initial HEX view state */
  initialShowHex?: boolean;
  /** Clear messages handler */
  onClear?: () => void;
}

/**
 * Formats a timestamp for display.
 */
function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * WebSocket message list with toggles and actions.
 */
export function WsMessageList({
  messages,
  initialAutoScroll = true,
  initialShowHex = false,
  onClear,
}: WsMessageListProps): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  const flatListRef = useRef<FlatList<WsMessage>>(null);
  const [autoScroll, setAutoScroll] = useState(initialAutoScroll);
  const [showHex, setShowHex] = useState(initialShowHex);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (autoScroll && messages.length > 0) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [messages.length, autoScroll]);

  /**
   * Copy message to clipboard.
   */
  const copyMessage = useCallback(
    async (msg: WsMessage) => {
      const text = showHex ? formatHex(stringToHex(msg.data)) : msg.data;
      try {
        await Clipboard.setStringAsync(text);
        Alert.alert('Copied', 'Message copied to clipboard');
      } catch {
        Alert.alert('Error', 'Failed to copy to clipboard');
      }
    },
    [showHex]
  );

  /**
   * Handle clear button press.
   */
  const handleClear = useCallback(() => {
    if (onClear) {
      Alert.alert('Clear Messages', 'Are you sure you want to clear all messages?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: onClear },
      ]);
    }
  }, [onClear]);

  /**
   * Render a single message item.
   */
  const renderMessage: ListRenderItem<WsMessage> = useCallback(
    ({ item }) => {
      const isSent = item.direction === 'sent';
      const directionColor = isSent ? colors.primary : colors.success;
      const displayText = showHex ? formatHex(stringToHex(item.data)) : item.data;

      return (
        <TouchableOpacity
          style={[styles.messageItem, { borderLeftColor: directionColor }]}
          onLongPress={() => copyMessage(item)}
          delayLongPress={500}
          activeOpacity={0.7}
        >
          <View style={styles.messageHeader}>
            <View style={styles.messageMeta}>
              <Ionicons
                name={isSent ? 'arrow-up' : 'arrow-down'}
                size={14}
                color={directionColor}
              />
              <Text style={[styles.messageDirection, { color: directionColor }]}>
                {isSent ? 'SENT' : 'RECEIVED'}
              </Text>
            </View>
            <Text style={[styles.messageTime, { color: colors.textSecondary }]}>
              {formatTime(item.timestamp)}
            </Text>
          </View>
          <Text
            style={[styles.messageText, { color: colors.text }, showHex && styles.messageTextMono]}
            numberOfLines={showHex ? undefined : 10}
          >
            {displayText}
          </Text>
        </TouchableOpacity>
      );
    },
    [colors, showHex, copyMessage]
  );

  /**
   * Key extractor for FlatList.
   */
  const keyExtractor = useCallback((item: WsMessage) => item.id, []);

  /**
   * Item separator.
   */
  const ItemSeparator = useCallback(
    () => <View style={[styles.separator, { backgroundColor: colors.border }]} />,
    [colors.border]
  );

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={[styles.toolbar, { borderBottomColor: colors.border }]}>
        <View style={styles.toolbarLeft}>
          {/* AutoScroll Toggle */}
          <TouchableOpacity
            style={[styles.toggleButton, autoScroll && { backgroundColor: `${colors.primary}15` }]}
            onPress={() => setAutoScroll(!autoScroll)}
          >
            <Ionicons
              name={autoScroll ? 'arrow-down-circle' : 'arrow-down-circle-outline'}
              size={18}
              color={autoScroll ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                styles.toggleText,
                { color: autoScroll ? colors.primary : colors.textSecondary },
              ]}
            >
              Auto
            </Text>
          </TouchableOpacity>

          {/* HEX Toggle */}
          <TouchableOpacity
            style={[styles.toggleButton, showHex && { backgroundColor: `${colors.primary}15` }]}
            onPress={() => setShowHex(!showHex)}
          >
            <Ionicons
              name={showHex ? 'code' : 'code-outline'}
              size={18}
              color={showHex ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                styles.toggleText,
                { color: showHex ? colors.primary : colors.textSecondary },
              ]}
            >
              Hex
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toolbarRight}>
          <Text style={[styles.countText, { color: colors.textSecondary }]}>
            {messages.length} msg{messages.length !== 1 ? 's' : ''}
          </Text>
          {onClear && messages.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
              <Ionicons name="trash-outline" size={18} color={colors.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Message List */}
      {messages.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="chatbubbles-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No Messages</Text>
          <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
            Messages will appear here once you connect and start exchanging data
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator
          onScrollBeginDrag={() => {
            if (autoScroll) setAutoScroll(false);
          }}
        />
      )}

      {/* Long-press hint */}
      {messages.length > 0 && (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Long-press a message to copy
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolbarLeft: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  toggleText: {
    ...typography.caption1,
    fontWeight: '500',
  },
  countText: {
    ...typography.caption1,
  },
  clearButton: {
    padding: spacing.xs,
  },
  listContent: {
    padding: spacing.sm,
  },
  messageItem: {
    paddingLeft: spacing.md,
    paddingVertical: spacing.sm,
    borderLeftWidth: 3,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  messageMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  messageDirection: {
    ...typography.caption2,
    fontWeight: '700',
  },
  messageTime: {
    ...typography.caption2,
  },
  messageText: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
  },
  messageTextMono: {
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.md,
    marginVertical: spacing.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    ...typography.title3,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptyDescription: {
    ...typography.body,
    textAlign: 'center',
  },
  hint: {
    ...typography.caption2,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
});

export default WsMessageList;
