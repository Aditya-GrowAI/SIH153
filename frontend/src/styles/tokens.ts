/**
 * Design tokens as TypeScript constants.
 * Used by Recharts, React Flow, and any JS that needs color values.
 * These mirror the CSS custom properties in index.css exactly.
 */

export const colors = {
  slateBase: '#1a1d23',
  slateSurface: '#22262e',
  slateRaised: '#282d36',
  slateBorder: '#2e333d',
  textPrimary: '#e2e4e9',
  textSecondary: '#a8adb8',
  textMuted: '#7a808c',

  // Risk ramp
  riskNormal: 'hsl(210, 15%, 55%)',
  riskLow: 'hsl(200, 30%, 50%)',
  riskMedium: 'hsl(30, 65%, 55%)',
  riskHigh: 'hsl(10, 70%, 55%)',
  riskCritical: 'hsl(4, 78%, 52%)',

  // Treatment
  observed: '#a8adb8',
  predicted: '#7a808c',
  nowAccent: 'hsl(45, 85%, 60%)',

  // Functional
  success: 'hsl(160, 45%, 45%)',
  info: 'hsl(210, 40%, 55%)',
} as const;

export type RiskLevel = 'normal' | 'low' | 'medium' | 'high' | 'critical';

export const riskColors: Record<RiskLevel, string> = {
  normal: colors.riskNormal,
  low: colors.riskLow,
  medium: colors.riskMedium,
  high: colors.riskHigh,
  critical: colors.riskCritical,
};

/** Recharts-friendly chart styling */
export const chartDefaults = {
  gridStroke: colors.slateBorder,
  axisStroke: colors.textMuted,
  axisTickFill: colors.textMuted,
  tooltipBg: colors.slateRaised,
  tooltipBorder: colors.slateBorder,
  tooltipText: colors.textPrimary,
  cursorStroke: colors.textMuted,
  fontSize: 11,
} as const;
