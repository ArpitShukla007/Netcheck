/**
 * Library utilities barrel export.
 * Re-exports all utility modules for convenient importing.
 *
 * @example
 * ```typescript
 * import { logger, storage, httpClient } from '@/lib';
 * ```
 */

export { logger, createLogger } from './logger';
export type { LoggerConfig } from './logger';

export { storage } from './storage';

export {
  httpClient,
  createWebSocket,
  formatBytes,
  formatDuration,
  getStatusCategory,
  isSuccessStatus,
} from './network';
export type { WsCallbacks, WsConnection } from './network';
