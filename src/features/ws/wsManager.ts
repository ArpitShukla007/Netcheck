/**
 * WebSocketManager - Managed WebSocket connection class.
 *
 * Provides a clean API for WebSocket connections with:
 * - Connection state management
 * - Event callbacks (onOpen, onMessage, onError, onClose)
 * - Graceful close with code/reason
 * - Memory leak prevention (cleanup listeners)
 * - Safe send (prevents sending when disconnected)
 *
 * State transitions:
 *   disconnected -> connecting -> connected
 *                     |              |
 *                     v              v
 *                   error <-----> disconnected
 */

import { WsConnectionState } from '@/types';

/**
 * Message received callback.
 * @param data - The message data as string
 * @param isBinary - Whether the message appears to contain non-printable characters
 */
export type OnMessageCallback = (data: string, isBinary: boolean) => void;

/**
 * State change callback.
 */
export type OnStateChangeCallback = (state: WsConnectionState) => void;

/**
 * Error callback.
 */
export type OnErrorCallback = (error: string) => void;

/**
 * Close callback.
 */
export type OnCloseCallback = (code: number, reason: string) => void;

/**
 * Open callback.
 */
export type OnOpenCallback = () => void;

/**
 * WebSocket manager configuration.
 */
export interface WebSocketManagerConfig {
  /** URL to connect to */
  url: string;
  /** Optional protocols */
  protocols?: string[];
  /** Callbacks */
  onStateChange?: OnStateChangeCallback;
  onMessage?: OnMessageCallback;
  onError?: OnErrorCallback;
  onClose?: OnCloseCallback;
  onOpen?: OnOpenCallback;
}

/**
 * Managed WebSocket connection class.
 *
 * @example
 * ```typescript
 * const manager = new WebSocketManager({
 *   url: 'wss://echo.example.com',
 *   onStateChange: (state) => console.log('State:', state),
 *   onMessage: (data) => console.log('Received:', data),
 * });
 *
 * manager.connect();
 * manager.send('Hello!');
 * manager.disconnect();
 * ```
 */
export class WebSocketManager {
  private ws: WebSocket | null = null;
  private _state: WsConnectionState = 'disconnected';
  private _url: string = '';
  private _protocols?: string[];

  // Callbacks
  private _onStateChange?: OnStateChangeCallback;
  private _onMessage?: OnMessageCallback;
  private _onError?: OnErrorCallback;
  private _onClose?: OnCloseCallback;
  private _onOpen?: OnOpenCallback;

  /**
   * Creates a new WebSocketManager.
   * Does not connect automatically - call connect() to establish connection.
   */
  constructor(config?: Partial<WebSocketManagerConfig>) {
    if (config) {
      this._url = config.url ?? '';
      this._protocols = config.protocols;
      this._onStateChange = config.onStateChange;
      this._onMessage = config.onMessage;
      this._onError = config.onError;
      this._onClose = config.onClose;
      this._onOpen = config.onOpen;
    }
  }

  /**
   * Current connection state.
   */
  get state(): WsConnectionState {
    return this._state;
  }

  /**
   * Current WebSocket URL.
   */
  get url(): string {
    return this._url;
  }

  /**
   * Whether currently connected.
   */
  get isConnected(): boolean {
    return this._state === 'connected';
  }

  /**
   * Set state change callback.
   */
  set onStateChange(callback: OnStateChangeCallback | undefined) {
    this._onStateChange = callback;
  }

  /**
   * Set message callback.
   */
  set onMessage(callback: OnMessageCallback | undefined) {
    this._onMessage = callback;
  }

  /**
   * Set error callback.
   */
  set onError(callback: OnErrorCallback | undefined) {
    this._onError = callback;
  }

  /**
   * Set close callback.
   */
  set onClose(callback: OnCloseCallback | undefined) {
    this._onClose = callback;
  }

  /**
   * Set open callback.
   */
  set onOpen(callback: OnOpenCallback | undefined) {
    this._onOpen = callback;
  }

  /**
   * Updates internal state and notifies callback.
   */
  private setState(newState: WsConnectionState): void {
    if (this._state !== newState) {
      this._state = newState;
      this._onStateChange?.(newState);
    }
  }

  /**
   * Checks if a string contains non-printable characters (likely binary).
   */
  private isBinaryLike(str: string): boolean {
    // Check for characters outside printable ASCII range
    return /[^\x20-\x7E\t\n\r]/.test(str);
  }

  /**
   * Connect to WebSocket server.
   *
   * @param url - WebSocket URL (ws:// or wss://)
   * @param protocols - Optional subprotocols
   */
  connect(url?: string, protocols?: string[]): void {
    // Use provided URL or stored URL
    const targetUrl = url ?? this._url;
    const targetProtocols = protocols ?? this._protocols;

    if (!targetUrl) {
      this._onError?.('WebSocket URL is required');
      this.setState('error');
      return;
    }

    // Validate URL
    try {
      const parsed = new URL(targetUrl);
      if (parsed.protocol !== 'ws:' && parsed.protocol !== 'wss:') {
        this._onError?.('Invalid WebSocket URL: must use ws:// or wss://');
        this.setState('error');
        return;
      }
    } catch {
      this._onError?.('Invalid WebSocket URL format');
      this.setState('error');
      return;
    }

    // Close existing connection if any
    if (this.ws) {
      this.disconnect();
    }

    // Store URL for reconnection
    this._url = targetUrl;
    this._protocols = targetProtocols;

    // Start connecting
    this.setState('connecting');

    try {
      // Create WebSocket
      this.ws = targetProtocols
        ? new WebSocket(targetUrl, targetProtocols)
        : new WebSocket(targetUrl);

      // Set up event handlers
      this.ws.onopen = this.handleOpen.bind(this);
      this.ws.onmessage = this.handleMessage.bind(this);
      this.ws.onerror = this.handleError.bind(this);
      this.ws.onclose = this.handleClose.bind(this);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create WebSocket';
      this._onError?.(message);
      this.setState('error');
    }
  }

  /**
   * Disconnect from WebSocket server.
   *
   * @param code - Close code (default: 1000 = normal closure)
   * @param reason - Close reason
   */
  disconnect(code: number = 1000, reason: string = 'Client closed connection'): void {
    if (this.ws) {
      try {
        // Only close if not already closing/closed
        if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
          this.ws.close(code, reason);
        }
      } catch {
        // Ignore close errors
      }

      // Clean up
      this.cleanup();
    }

    this.setState('disconnected');
  }

  /**
   * Send a text message.
   *
   * @param text - Message to send
   * @returns true if sent successfully, false if not connected
   */
  send(text: string): boolean {
    if (!this.ws || this._state !== 'connected') {
      return false;
    }

    try {
      this.ws.send(text);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send message';
      this._onError?.(message);
      return false;
    }
  }

  /**
   * Clean up WebSocket and remove listeners.
   * Call this when unmounting to prevent memory leaks.
   */
  destroy(): void {
    this.disconnect();
    this._onStateChange = undefined;
    this._onMessage = undefined;
    this._onError = undefined;
    this._onClose = undefined;
    this._onOpen = undefined;
  }

  /**
   * Internal cleanup of WebSocket instance.
   */
  private cleanup(): void {
    if (this.ws) {
      // Remove all listeners
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      this.ws = null;
    }
  }

  /**
   * Handle WebSocket open event.
   */
  private handleOpen(): void {
    this.setState('connected');
    this._onOpen?.();
  }

  /**
   * Handle WebSocket message event.
   */
  private handleMessage(event: MessageEvent): void {
    // Convert data to string
    const data = typeof event.data === 'string' ? event.data : String(event.data);
    const isBinary = this.isBinaryLike(data);
    this._onMessage?.(data, isBinary);
  }

  /**
   * Handle WebSocket error event.
   * Note: The error event doesn't provide much detail in browsers.
   */
  private handleError(): void {
    // WebSocket errors are vague in browsers, so we provide a generic message
    // The actual error details usually come in the close event
    this._onError?.('WebSocket connection error');
    this.setState('error');
  }

  /**
   * Handle WebSocket close event.
   */
  private handleClose(event: CloseEvent): void {
    const code = event.code;
    const reason = event.reason || this.getCloseReason(code);

    this._onClose?.(code, reason);
    this.cleanup();

    // Only set disconnected if not already in error state
    if (this._state !== 'error') {
      this.setState('disconnected');
    }
  }

  /**
   * Get human-readable close reason from code.
   */
  private getCloseReason(code: number): string {
    switch (code) {
      case 1000:
        return 'Normal closure';
      case 1001:
        return 'Going away';
      case 1002:
        return 'Protocol error';
      case 1003:
        return 'Unsupported data';
      case 1006:
        return 'Abnormal closure (no close frame)';
      case 1007:
        return 'Invalid frame payload data';
      case 1008:
        return 'Policy violation';
      case 1009:
        return 'Message too big';
      case 1010:
        return 'Missing extension';
      case 1011:
        return 'Internal error';
      case 1012:
        return 'Service restart';
      case 1013:
        return 'Try again later';
      case 1015:
        return 'TLS handshake failure';
      default:
        return `Unknown (code: ${code})`;
    }
  }
}

export default WebSocketManager;
