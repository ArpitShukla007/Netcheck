/**
 * Design system theme constants.
 * Centralized design tokens for consistent styling across components.
 */

/**
 * Color palette for light and dark themes.
 */
export const colors = {
  light: {
    /** Primary brand color */
    primary: '#007AFF',
    /** Primary color with hover/pressed state */
    primaryDark: '#0056B3',
    /** Background color */
    background: '#F2F2F7',
    /** Surface/card background */
    surface: '#FFFFFF',
    /** Primary text color */
    text: '#000000',
    /** Secondary/muted text */
    textSecondary: '#6B6B6B',
    /** Placeholder text */
    textPlaceholder: '#9E9E9E',
    /** Border color */
    border: '#E5E5EA',
    /** Error/destructive color */
    error: '#FF3B30',
    /** Success color */
    success: '#34C759',
    /** Warning color */
    warning: '#FF9500',
    /** Info color */
    info: '#5AC8FA',
    /** Disabled state */
    disabled: '#C7C7CC',
    /** Tab bar background */
    tabBar: '#FFFFFF',
    /** Tab bar border */
    tabBarBorder: '#E5E5EA',
  },
  dark: {
    primary: '#0A84FF',
    primaryDark: '#409CFF',
    background: '#000000',
    surface: '#1C1C1E',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    textPlaceholder: '#636366',
    border: '#38383A',
    error: '#FF453A',
    success: '#30D158',
    warning: '#FF9F0A',
    info: '#64D2FF',
    disabled: '#48484A',
    tabBar: '#1C1C1E',
    tabBarBorder: '#38383A',
  },
} as const;

/**
 * Spacing scale (in pixels).
 * Use these values for margins, padding, and gaps.
 */
export const spacing = {
  /** 4px - Extra small */
  xs: 4,
  /** 8px - Small */
  sm: 8,
  /** 12px - Medium small */
  md: 12,
  /** 16px - Medium */
  lg: 16,
  /** 24px - Large */
  xl: 24,
  /** 32px - Extra large */
  xxl: 32,
} as const;

/**
 * Border radius values.
 */
export const borderRadius = {
  /** 4px - Small */
  sm: 4,
  /** 8px - Medium (default) */
  md: 8,
  /** 12px - Large */
  lg: 12,
  /** 16px - Extra large */
  xl: 16,
  /** Full rounded (pill shape) */
  full: 9999,
} as const;

/**
 * Typography scale.
 */
export const typography = {
  /** Large title - 34px bold */
  largeTitle: {
    fontSize: 34,
    fontWeight: '700' as const,
    lineHeight: 41,
  },
  /** Title 1 - 28px bold */
  title1: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
  },
  /** Title 2 - 22px bold */
  title2: {
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
  },
  /** Title 3 - 20px semibold */
  title3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 25,
  },
  /** Headline - 17px semibold */
  headline: {
    fontSize: 17,
    fontWeight: '600' as const,
    lineHeight: 22,
  },
  /** Body - 17px regular */
  body: {
    fontSize: 17,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  /** Callout - 16px regular */
  callout: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 21,
  },
  /** Subhead - 15px regular */
  subhead: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  /** Footnote - 13px regular */
  footnote: {
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
  },
  /** Caption 1 - 12px regular */
  caption1: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  /** Caption 2 - 11px regular */
  caption2: {
    fontSize: 11,
    fontWeight: '400' as const,
    lineHeight: 13,
  },
} as const;

/**
 * Shadow definitions for elevation.
 */
export const shadows = {
  /** No shadow */
  none: {},
  /** Small shadow for subtle elevation */
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  /** Medium shadow for cards */
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  /** Large shadow for modals/popovers */
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

/**
 * Animation durations in milliseconds.
 */
export const animation = {
  /** Fast - 150ms */
  fast: 150,
  /** Normal - 250ms */
  normal: 250,
  /** Slow - 400ms */
  slow: 400,
} as const;

/**
 * Gets the appropriate color palette based on color scheme.
 */
export function getColors(colorScheme: 'light' | 'dark' | null | undefined) {
  return colorScheme === 'dark' ? colors.dark : colors.light;
}

export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof colors.light;
