/**
 * WebSocket feature module barrel export.
 *
 * This module provides WebSocket connection testing functionality.
 */

// Types
export * from './types';

// WebSocket Manager
export { WebSocketManager } from './wsManager';
export type {
  OnMessageCallback,
  OnStateChangeCallback,
  OnErrorCallback,
  OnCloseCallback,
  OnOpenCallback,
  WebSocketManagerConfig,
} from './wsManager';

// Components
export * from './components';
