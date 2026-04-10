export const COLORS = {
  // Background layers
  backgroundDark: '#0A0A16',
  backgroundMid: '#0D0D1A',
  backgroundLight: '#1A1A2E',

  // Primary accent — electric blue
  primary: '#4F7FFF',
  primaryGlow: 'rgba(79, 127, 255, 0.3)',

  // Score / success — neon green
  score: '#00E5A0',
  scoreGlow: 'rgba(0, 229, 160, 0.25)',

  // Combo / fire — warm amber
  combo: '#FF9F43',
  comboGlow: 'rgba(255, 159, 67, 0.2)',

  // Rank tiers (percentile-based)
  rankGold: '#FFD700',
  rankSilver: '#C0C0C0',
  rankBronze: '#CD7F32',
  rankDefault: '#8B9DC3',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.65)',
  textMuted: 'rgba(255, 255, 255, 0.35)',

  // Button
  buttonGradientStart: '#4F7FFF',
  buttonGradientEnd: '#7B5CFF',
  buttonText: '#FFFFFF',

  // Shimmer
  shimmerBase: 'rgba(255, 255, 255, 0.05)',
  shimmerHighlight: 'rgba(255, 255, 255, 0.35)',

  // Confetti palette
  confettiColors: [
    '#FF6B6B', // coral red
    '#4ECDC4', // teal
    '#FFE66D', // yellow
    '#A8E6CF', // mint
    '#FF8A5C', // orange
    '#7C5CFC', // purple
    '#00E5A0', // neon green
    '#FF9FF3', // pink
  ],
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const FONT_SIZES = {
  caption: 12,
  body: 16,
  subtitle: 18,
  title: 24,
  heading: 32,
  hero: 56,
  mega: 72,
} as const;

export const FONT_WEIGHTS = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
  black: '900' as const,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/**
 * Returns rank color based on percentile position.
 * Top 10% = gold, top 25% = silver, top 50% = bronze, else default.
 */
export function getRankColor(rank: number, totalPlayers: number): string {
  const percentile = rank / totalPlayers;
  if (percentile <= 0.01) return COLORS.rankGold;    // Top 1%
  if (percentile <= 0.10) return COLORS.rankSilver;   // Top 10%
  if (percentile <= 0.25) return COLORS.rankBronze;   // Top 25%
  return COLORS.rankDefault;
}

/**
 * Animation timing presets.
 */
export const ANIMATION = {
  /** Game-like deceleration curve — fast start, smooth landing */
  GAME_EASING: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Score spring — slight overshoot for ticking feel */
  SCORE_SPRING: { damping: 15, stiffness: 80, mass: 1 },
  /** Badge entry — bouncy overshoot */
  BADGE_SPRING_IN: { damping: 8, stiffness: 120 },
  /** Badge settle */
  BADGE_SPRING_SETTLE: { damping: 12, stiffness: 100 },
  /** Button press — snappy feedback */
  PRESS_SPRING_DOWN: { damping: 15, stiffness: 200 },
  /** Button release — gentle return */
  PRESS_SPRING_UP: { damping: 10, stiffness: 150 },
  /** Flame pulse duration (one direction) */
  FLAME_PULSE_MS: 800,
  /** Shimmer sweep duration */
  SHIMMER_DURATION_MS: 1800,
  /** Rank reveal duration */
  RANK_REVEAL_MS: 500,
  /** Delay between score complete and rank reveal */
  RANK_DELAY_MS: 200,
  /** Delay between rank and share button */
  SHARE_DELAY_MS: 500,
} as const;
