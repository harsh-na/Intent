/**
 * Design System - Colors, Spacing, Typography
 */

export const Colors = {
  // Primary
  primary: "#2563eb",
  primaryLight: "#93c5fd",
  primaryDark: "#1e40af",

  // Secondary
  secondary: "#f59e0b",
  secondaryLight: "#fcd34d",
  secondaryDark: "#d97706",

  // Neutrals
  white: "#ffffff",
  black: "#000000",
  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
  },

  // Status
  success: "#10b981",
  successLight: "#d1fae5",
  error: "#ef4444",
  errorLight: "#fee2e2",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  info: "#3b82f6",
  infoLight: "#dbeafe",

  // Backgrounds
  background: "#f8fafc",
  surface: "#ffffff",
  surfaceAlt: "#f9fafb",

  // Text
  text: "#111827",
  textSecondary: "#6b7280",
  textTertiary: "#9ca3af",

  // Shadows
  shadowLight: "rgba(0, 0, 0, 0.05)",
  shadowMedium: "rgba(0, 0, 0, 0.1)",
  shadowHeavy: "rgba(0, 0, 0, 0.15)",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Typography = {
  // Headings
  h1: {
    fontSize: 36,
    fontWeight: "800" as const,
    lineHeight: 44,
  },
  h2: {
    fontSize: 28,
    fontWeight: "800" as const,
    lineHeight: 36,
  },
  h3: {
    fontSize: 24,
    fontWeight: "700" as const,
    lineHeight: 32,
  },
  h4: {
    fontSize: 20,
    fontWeight: "700" as const,
    lineHeight: 28,
  },

  // Body
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
    lineHeight: 24,
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: "400" as const,
    lineHeight: 16,
  },

  // Labels
  label: {
    fontSize: 14,
    fontWeight: "600" as const,
    lineHeight: 20,
  },
  labelSmall: {
    fontSize: 12,
    fontWeight: "600" as const,
    lineHeight: 16,
  },

  // Captions
  caption: {
    fontSize: 11,
    fontWeight: "500" as const,
    lineHeight: 14,
  },
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const Shadows = {
  sm: {
    shadowColor: Colors.shadowLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.shadowMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.shadowHeavy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
};
