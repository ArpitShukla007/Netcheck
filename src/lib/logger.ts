/**
 * Centralized logging utility for the NetCheck application.
 *
 * Features:
 * - Multiple log levels (debug, info, warn, error)
 * - Configurable maximum log size to prevent memory bloat
 * - Subscriber pattern for real-time log updates
 * - Automatic timestamps
 *
 * @example
 * ```typescript
 * import { logger } from '@/lib/logger';
 *
 * // Log messages
 * logger.info('Request started', { url: 'https://api.example.com' });
 * logger.error('Request failed', { status: 500 });
 *
 * // Subscribe to log updates
 * const unsubscribe = logger.subscribe((entry) => {
 *   console.log(`[${entry.level}] ${entry.message}`);
 * });
 *
 * // Clean up
 * unsubscribe();
 * ```
 */

import { LogEntry, LogLevel, LogSubscriber, generateId } from '@/types';

/** Default maximum number of log entries to retain */
const DEFAULT_MAX_ENTRIES = 500;

/**
 * Logger configuration options.
 */
interface LoggerConfig {
  /** Maximum number of log entries to keep in memory */
  maxEntries: number;
  /** Minimum log level to record (logs below this level are ignored) */
  minLevel: LogLevel;
}

/**
 * Log level priority for filtering.
 */
const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/**
 * Creates a new logger instance with the specified configuration.
 */
function createLogger(initialConfig?: Partial<LoggerConfig>) {
  /** Current logger configuration */
  let config: LoggerConfig = {
    maxEntries: initialConfig?.maxEntries ?? DEFAULT_MAX_ENTRIES,
    minLevel: initialConfig?.minLevel ?? 'debug',
  };

  /** In-memory log storage */
  let logs: LogEntry[] = [];

  /** Set of active log subscribers */
  const subscribers = new Set<LogSubscriber>();

  /**
   * Checks if a log level should be recorded based on current config.
   */
  function shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[config.minLevel];
  }

  /**
   * Trims logs array to stay within maxEntries limit.
   * Removes oldest entries first (FIFO).
   */
  function trimLogs(): void {
    if (logs.length > config.maxEntries) {
      const excess = logs.length - config.maxEntries;
      logs = logs.slice(excess);
    }
  }

  /**
   * Notifies all subscribers of a new log entry.
   */
  function notifySubscribers(entry: LogEntry): void {
    subscribers.forEach((subscriber) => {
      try {
        subscriber(entry);
      } catch (error) {
        // Prevent subscriber errors from breaking the logger
        console.error('Logger subscriber error:', error);
      }
    });
  }

  /**
   * Creates and appends a log entry.
   */
  function appendLog(level: LogLevel, message: string, data?: unknown): LogEntry | null {
    if (!shouldLog(level)) {
      return null;
    }

    const entry: LogEntry = {
      id: generateId(),
      timestamp: Date.now(),
      level,
      message,
      data,
    };

    logs.push(entry);
    trimLogs();
    notifySubscribers(entry);

    // Also output to console in development
    if (__DEV__) {
      const consoleMethod = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log';
      console[consoleMethod](`[${level.toUpperCase()}] ${message}`, data ?? '');
    }

    return entry;
  }

  return {
    /**
     * Logs a debug message.
     * Use for detailed debugging information.
     */
    debug(message: string, data?: unknown): LogEntry | null {
      return appendLog('debug', message, data);
    },

    /**
     * Logs an info message.
     * Use for general operational information.
     */
    info(message: string, data?: unknown): LogEntry | null {
      return appendLog('info', message, data);
    },

    /**
     * Logs a warning message.
     * Use for potentially problematic situations.
     */
    warn(message: string, data?: unknown): LogEntry | null {
      return appendLog('warn', message, data);
    },

    /**
     * Logs an error message.
     * Use for error conditions and exceptions.
     */
    error(message: string, data?: unknown): LogEntry | null {
      return appendLog('error', message, data);
    },

    /**
     * Subscribes to log updates.
     * @returns Unsubscribe function
     */
    subscribe(callback: LogSubscriber): () => void {
      subscribers.add(callback);
      return () => {
        subscribers.delete(callback);
      };
    },

    /**
     * Returns all current log entries.
     * Returns a copy to prevent external mutation.
     */
    getLogs(): LogEntry[] {
      return [...logs];
    },

    /**
     * Returns logs filtered by level.
     */
    getLogsByLevel(level: LogLevel): LogEntry[] {
      return logs.filter((log) => log.level === level);
    },

    /**
     * Returns the most recent N log entries.
     */
    getRecentLogs(count: number): LogEntry[] {
      const start = Math.max(0, logs.length - count);
      return logs.slice(start);
    },

    /**
     * Clears all log entries.
     */
    clear(): void {
      logs = [];
    },

    /**
     * Returns the current number of log entries.
     */
    getCount(): number {
      return logs.length;
    },

    /**
     * Updates the logger configuration.
     */
    configure(newConfig: Partial<LoggerConfig>): void {
      config = { ...config, ...newConfig };
      trimLogs(); // Apply new maxEntries limit immediately
    },

    /**
     * Returns the current configuration.
     */
    getConfig(): Readonly<LoggerConfig> {
      return { ...config };
    },

    /**
     * Formats a log entry as a string.
     */
    formatEntry(entry: LogEntry): string {
      const date = new Date(entry.timestamp);
      const timestamp = date.toISOString();
      const dataStr = entry.data ? ` | ${JSON.stringify(entry.data)}` : '';
      return `[${timestamp}] [${entry.level.toUpperCase()}] ${entry.message}${dataStr}`;
    },

    /**
     * Exports all logs as a formatted string.
     * Useful for sharing/debugging.
     */
    export(): string {
      return logs.map((entry) => this.formatEntry(entry)).join('\n');
    },
  };
}

/** Global logger instance */
export const logger = createLogger();

/** Export the factory for testing or multiple logger instances */
export { createLogger };

/** Re-export types for convenience */
export type { LoggerConfig };
