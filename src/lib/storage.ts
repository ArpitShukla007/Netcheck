/**
 * Type-safe AsyncStorage wrapper for the NetCheck application.
 *
 * Features:
 * - Generic typed get/set operations
 * - Safe JSON parsing with error handling
 * - Predefined storage keys for type safety
 * - Batch operations support
 *
 * @example
 * ```typescript
 * import { storage } from '@/lib/storage';
 * import { StorageKey } from '@/types';
 *
 * // Store data
 * await storage.set(StorageKey.SETTINGS, { theme: 'dark' });
 *
 * // Retrieve data
 * const settings = await storage.get<AppSettings>(StorageKey.SETTINGS);
 *
 * // Remove data
 * await storage.remove(StorageKey.SETTINGS);
 * ```
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKey, StorageResult } from '@/types';
import { logger } from './logger';

/**
 * Type-safe storage operations wrapper.
 */
export const storage = {
  /**
   * Retrieves and parses a value from storage.
   *
   * @param key - Storage key to retrieve
   * @returns Parsed value or null if not found/invalid
   *
   * @example
   * ```typescript
   * const settings = await storage.get<AppSettings>(StorageKey.SETTINGS);
   * if (settings) {
   *   console.log(settings.theme);
   * }
   * ```
   */
  async get<T>(key: StorageKey | string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);

      if (raw === null) {
        return null;
      }

      // Attempt to parse as JSON
      try {
        return JSON.parse(raw) as T;
      } catch {
        // If parsing fails, return raw string if T is string
        // Otherwise return null to indicate invalid data
        logger.warn('Storage parse failed, returning null', { key });
        return null;
      }
    } catch (error) {
      logger.error('Storage get failed', { key, error });
      return null;
    }
  },

  /**
   * Retrieves a value with a detailed result object.
   * Use when you need to distinguish between "not found" and "parse error".
   *
   * @param key - Storage key to retrieve
   * @returns Result object with success status and data/error
   */
  async getSafe<T>(key: StorageKey | string): Promise<StorageResult<T | null>> {
    try {
      const raw = await AsyncStorage.getItem(key);

      if (raw === null) {
        return { success: true, data: null };
      }

      try {
        const data = JSON.parse(raw) as T;
        return { success: true, data };
      } catch (parseError) {
        return {
          success: false,
          error: `Failed to parse stored value: ${String(parseError)}`,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: `Storage read failed: ${String(error)}`,
      };
    }
  },

  /**
   * Stores a value in storage.
   * Objects are automatically serialized to JSON.
   *
   * @param key - Storage key
   * @param value - Value to store (will be JSON serialized)
   *
   * @example
   * ```typescript
   * await storage.set(StorageKey.SETTINGS, {
   *   theme: 'dark',
   *   timeout: 30000,
   * });
   * ```
   */
  async set<T>(key: StorageKey | string, value: T): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      await AsyncStorage.setItem(key, serialized);
      logger.debug('Storage set', { key, size: serialized.length });
    } catch (error) {
      logger.error('Storage set failed', { key, error });
      throw new Error(`Failed to store value for key "${key}": ${String(error)}`);
    }
  },

  /**
   * Stores a value with a detailed result object.
   *
   * @param key - Storage key
   * @param value - Value to store
   * @returns Result object indicating success or failure
   */
  async setSafe<T>(key: StorageKey | string, value: T): Promise<StorageResult<void>> {
    try {
      const serialized = JSON.stringify(value);
      await AsyncStorage.setItem(key, serialized);
      return { success: true, data: undefined };
    } catch (error) {
      return {
        success: false,
        error: `Failed to store value: ${String(error)}`,
      };
    }
  },

  /**
   * Removes a value from storage.
   *
   * @param key - Storage key to remove
   */
  async remove(key: StorageKey | string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
      logger.debug('Storage removed', { key });
    } catch (error) {
      logger.error('Storage remove failed', { key, error });
      throw new Error(`Failed to remove key "${key}": ${String(error)}`);
    }
  },

  /**
   * Clears all storage data.
   * Use with caution - this removes ALL stored data.
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      logger.info('Storage cleared');
    } catch (error) {
      logger.error('Storage clear failed', { error });
      throw new Error(`Failed to clear storage: ${String(error)}`);
    }
  },

  /**
   * Gets all storage keys.
   *
   * @returns Array of all storage keys
   */
  async getAllKeys(): Promise<readonly string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      logger.error('Storage getAllKeys failed', { error });
      return [];
    }
  },

  /**
   * Gets multiple values at once.
   *
   * @param keys - Array of storage keys
   * @returns Map of key to parsed value
   */
  async getMultiple<T>(keys: (StorageKey | string)[]): Promise<Map<string, T | null>> {
    try {
      const pairs = await AsyncStorage.multiGet(keys);
      const result = new Map<string, T | null>();

      for (const [key, raw] of pairs) {
        if (raw === null) {
          result.set(key, null);
        } else {
          try {
            result.set(key, JSON.parse(raw) as T);
          } catch {
            result.set(key, null);
          }
        }
      }

      return result;
    } catch (error) {
      logger.error('Storage getMultiple failed', { keys, error });
      return new Map();
    }
  },

  /**
   * Sets multiple values at once.
   *
   * @param entries - Array of [key, value] pairs
   */
  async setMultiple<T>(entries: [StorageKey | string, T][]): Promise<void> {
    try {
      const pairs: [string, string][] = entries.map(([key, value]) => [key, JSON.stringify(value)]);
      await AsyncStorage.multiSet(pairs);
      logger.debug('Storage setMultiple', { count: entries.length });
    } catch (error) {
      logger.error('Storage setMultiple failed', { error });
      throw new Error(`Failed to store multiple values: ${String(error)}`);
    }
  },

  /**
   * Removes multiple values at once.
   *
   * @param keys - Array of storage keys to remove
   */
  async removeMultiple(keys: (StorageKey | string)[]): Promise<void> {
    try {
      await AsyncStorage.multiRemove(keys);
      logger.debug('Storage removeMultiple', { count: keys.length });
    } catch (error) {
      logger.error('Storage removeMultiple failed', { keys, error });
      throw new Error(`Failed to remove multiple keys: ${String(error)}`);
    }
  },

  /**
   * Merges a value with existing stored value.
   * Only works with objects - merges at the top level.
   *
   * @param key - Storage key
   * @param value - Partial value to merge
   */
  async merge<T extends object>(key: StorageKey | string, value: Partial<T>): Promise<void> {
    try {
      const existing = await this.get<T>(key);
      const merged = existing ? { ...existing, ...value } : value;
      await this.set(key, merged);
      logger.debug('Storage merged', { key });
    } catch (error) {
      logger.error('Storage merge failed', { key, error });
      throw new Error(`Failed to merge value for key "${key}": ${String(error)}`);
    }
  },

  /**
   * Checks if a key exists in storage.
   *
   * @param key - Storage key to check
   * @returns True if key exists, false otherwise
   */
  async exists(key: StorageKey | string): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value !== null;
    } catch {
      return false;
    }
  },
};

export default storage;
