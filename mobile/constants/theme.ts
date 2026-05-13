// ── Color System ─────────────────────────────────────────────
export const Colors = {
  // Brand
  primary:        '#6366F1',
  primaryDim:     '#4F46E5',
  primaryMuted:   '#6366F115',
  primarySubtle:  '#6366F130',

  // Semantic
  danger:         '#EF4444',
  dangerDim:      '#DC2626',
  dangerMuted:    '#EF444415',
  success:        '#22C55E',
  successMuted:   '#22C55E15',
  warning:        '#F59E0B',
  warningMuted:   '#F59E0B15',

  // Surface scale (deep dark)
  background:     '#080808',
  surface:        '#111111',
  surfaceElevated:'#181818',
  surfaceHigh:    '#222222',
  border:         '#242424',
  borderSubtle:   '#1C1C1C',

  // Typography
  textPrimary:    '#FAFAFA',
  textSecondary:  '#A1A1AA',
  textMuted:      '#52525B',
  textDisabled:   '#3F3F46',

  // Base
  white:          '#FFFFFF',
  black:          '#000000',
};

// ── Spacing (8dp grid) ────────────────────────────────────────
export const Spacing = {
  xs:   4,
  sm:   8,
  md:   16,
  lg:   24,
  xl:   32,
  xxl:  48,
  xxxl: 64,
};

// ── Typography ────────────────────────────────────────────────
export const FontSize = {
  xs:      11,
  sm:      12,
  md:      14,
  lg:      16,
  xl:      18,
  xxl:     22,
  xxxl:    28,
  display: 36,
};

export const FontWeight = {
  regular:   '400' as const,
  medium:    '500' as const,
  semibold:  '600' as const,
  bold:      '700' as const,
  extrabold: '800' as const,
  black:     '900' as const,
};

export const LetterSpacing = {
  tight:   -0.5,
  normal:  0,
  wide:    0.5,
  wider:   1,
  widest:  2,
  caps:    1.5,
};

// ── Shape ─────────────────────────────────────────────────────
export const Radius = {
  xs:   4,
  sm:   6,
  md:   10,
  lg:   14,
  xl:   20,
  xxl:  28,
  full: 9999,
};

// ── Elevation (Android shadow approximation) ──────────────────
export const Elevation = {
  sm: 2,
  md: 4,
  lg: 8,
};
