/**
 * Components barrel export.
 * Re-exports all UI components for convenient importing.
 *
 * @example
 * ```typescript
 * import { Screen, Card, PrimaryButton, TextField, ToggleRow } from '@/components';
 * ```
 */

// Theme and design tokens
export { colors, spacing, borderRadius, typography, shadows, animation, getColors } from './theme';
export type { ColorScheme, ThemeColors } from './theme';

// Layout components
export { Screen } from './Screen';
export type { ScreenProps } from './Screen';

// Container components
export { Card } from './Card';
export type { CardProps } from './Card';

// Input components
export { TextField } from './TextField';
export type { TextFieldProps } from './TextField';

export { ToggleRow } from './ToggleRow';
export type { ToggleRowProps } from './ToggleRow';

// Button components
export { PrimaryButton } from './PrimaryButton';
export type { PrimaryButtonProps } from './PrimaryButton';

// Log components
export { LogViewer } from './LogViewer';
export type { LogViewerProps } from './LogViewer';
