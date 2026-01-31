/**
 * WebSocket screen - WebSocket connection testing interface.
 *
 * Full-featured WebSocket tester with:
 * - URL input with validation (ws:// or wss://)
 * - Connect/Disconnect with status badge
 * - Message input with CRLF toggle
 * - Message list with HEX view and AutoScroll
 * - Full logging integration
 *
 * Test with: wss://ws.postman-echo.com/raw (echoes messages back)
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Screen, Card, spacing } from '@/components';
import {
  WsConnectionPanel,
  WsMessageInput,
  WsMessageList,
  WebSocketManager,
  DEFAULT_WS_FORM_STATE,
} from '@/features/ws';
import { useLogs, useSettings } from '@/hooks';
import { WsConnectionState, WsMessage, stringToHex, generateId } from '@/types';

/**
 * WebSocket testing screen component.
 */
export default function WebSocketScreen(): React.JSX.Element {
  const { logWs } = useLogs();
  const { settings } = useSettings();

  // WebSocket manager ref
  const wsManagerRef = useRef<WebSocketManager | null>(null);

  // Connection state
  const [url, setUrl] = useState(DEFAULT_WS_FORM_STATE.url || 'wss://ws.postman-echo.com/raw');
  const [connectionState, setConnectionState] = useState<WsConnectionState>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Message state
  const [message, setMessage] = useState('');
  const [addCrlf, setAddCrlf] = useState(false);
  const [messages, setMessages] = useState<WsMessage[]>([]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      wsManagerRef.current?.destroy();
    };
  }, []);

  /**
   * Handle connection state changes.
   */
  const handleStateChange = useCallback((state: WsConnectionState) => {
    setConnectionState(state);
    if (state !== 'error') {
      setConnectionError(null);
    }
  }, []);

  /**
   * Handle incoming messages.
   */
  const handleMessage = useCallback(
    (data: string, isBinary: boolean) => {
      // Add to local messages
      const newMessage: WsMessage = {
        id: generateId(),
        timestamp: Date.now(),
        direction: 'received',
        data,
      };
      setMessages((prev) => [...prev, newMessage]);

      // Log the received message
      const preview = data.length > 100 ? data.substring(0, 100) + '...' : data;
      if (isBinary) {
        logWs('received', preview, stringToHex(data));
      } else {
        logWs('received', preview);
      }
    },
    [logWs]
  );

  /**
   * Handle connection errors.
   */
  const handleError = useCallback(
    (error: string) => {
      setConnectionError(error);
      logWs('error', error);
    },
    [logWs]
  );

  /**
   * Handle connection close.
   */
  const handleClose = useCallback(
    (code: number, reason: string) => {
      logWs('info', `Disconnected (${code}): ${reason}`);
    },
    [logWs]
  );

  /**
   * Handle connection open.
   */
  const handleOpen = useCallback(() => {
    logWs('info', `Connected to ${url}`);
  }, [logWs, url]);

  /**
   * Connect to WebSocket server.
   */
  const handleConnect = useCallback(() => {
    if (!url.trim()) return;

    // Log connection attempt
    logWs('info', `Connecting to ${url.trim()}...`);

    // Create new manager if needed
    if (!wsManagerRef.current) {
      wsManagerRef.current = new WebSocketManager();
    }

    // Set up callbacks
    wsManagerRef.current.onStateChange = handleStateChange;
    wsManagerRef.current.onMessage = handleMessage;
    wsManagerRef.current.onError = handleError;
    wsManagerRef.current.onClose = handleClose;
    wsManagerRef.current.onOpen = handleOpen;

    // Connect
    wsManagerRef.current.connect(url.trim());
  }, [url, handleStateChange, handleMessage, handleError, handleClose, handleOpen, logWs]);

  /**
   * Disconnect from WebSocket server.
   */
  const handleDisconnect = useCallback(() => {
    wsManagerRef.current?.disconnect();
    logWs('info', 'Disconnecting...');
  }, [logWs]);

  /**
   * Send a message.
   */
  const handleSend = useCallback(() => {
    if (!message.trim() || connectionState !== 'connected') return;

    // Prepare message text (with optional CRLF conversion)
    let textToSend = message;
    if (addCrlf) {
      textToSend = message.replace(/\n/g, '\r\n');
    }

    // Send via WebSocket
    const success = wsManagerRef.current?.send(textToSend);

    if (success) {
      // Add to local messages
      const newMessage: WsMessage = {
        id: generateId(),
        timestamp: Date.now(),
        direction: 'sent',
        data: textToSend,
      };
      setMessages((prev) => [...prev, newMessage]);

      // Log the sent message
      const preview = textToSend.length > 100 ? textToSend.substring(0, 100) + '...' : textToSend;
      logWs('sent', preview);

      // Clear input
      setMessage('');
    }
  }, [message, addCrlf, connectionState, logWs]);

  /**
   * Clear all messages.
   */
  const handleClearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const isConnected = connectionState === 'connected';

  return (
    <Screen padding edges={['left', 'right']}>
      <View style={styles.container}>
        {/* Connection Panel */}
        <Card title="Connection" style={styles.card}>
          <WsConnectionPanel
            url={url}
            onUrlChange={setUrl}
            connectionState={connectionState}
            error={connectionError}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
          />
        </Card>

        {/* Message Input (only when connected) */}
        {isConnected && (
          <Card title="Send Message" style={styles.card}>
            <WsMessageInput
              message={message}
              onMessageChange={setMessage}
              addCrlf={addCrlf}
              onCrlfChange={setAddCrlf}
              isConnected={isConnected}
              onSend={handleSend}
            />
          </Card>
        )}

        {/* Messages Panel */}
        <Card
          title={`Messages (${messages.length})`}
          style={[styles.card, styles.messagesCard]}
          noPadding
        >
          <WsMessageList
            messages={messages}
            initialAutoScroll={settings.autoScrollDefault}
            initialShowHex={settings.hexDisplayDefault}
            onClear={handleClearMessages}
          />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    marginBottom: spacing.md,
  },
  messagesCard: {
    flex: 1,
    minHeight: 300,
  },
});
