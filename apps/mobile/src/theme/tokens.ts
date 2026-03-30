import { colors, radii, spacing } from "@driveready/ui";

export const lightTheme = {
  colors: {
    background: colors.canvasLight,
    surface: colors.surfaceLight,
    elevated: colors.elevatedLight,
    text: colors.textLight,
    textMuted: colors.textMutedLight,
    primary: colors.primary500,
    accent: colors.accent500,
    border: "rgba(18, 59, 115, 0.08)",
    success: colors.success,
    warning: colors.warning,
    risk: colors.risk,
    info: colors.info,
  },
  spacing,
  radii,
};

export const darkTheme = {
  colors: {
    background: colors.canvasDark,
    surface: colors.surfaceDark,
    elevated: colors.elevatedDark,
    text: colors.textDark,
    textMuted: colors.textMutedDark,
    primary: "#D9E7FB",
    accent: "#3AD5E2",
    border: "rgba(255, 255, 255, 0.08)",
    success: colors.success,
    warning: colors.warning,
    risk: colors.risk,
    info: colors.info,
  },
  spacing,
  radii,
};

export type AppTheme = typeof lightTheme | typeof darkTheme;
