/**
 * Utility functions for type-related operations.
 * Kept separate to avoid circular dependencies.
 */

/**
 * Generates a unique ID string.
 * Uses a combination of timestamp and random characters.
 */
export function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 9);
  return `${timestamp}-${randomPart}`;
}
