import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  interpolate,
  type SharedValue,
} from 'react-native-reanimated';
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  SPACING,
  ANIMATION,
  getRankColor,
} from '../constants/theme';
import { AnimationPhase } from '../types';

interface RankRevealProps {
  /** Player's rank (e.g., 3) */
  rank: number;
  /** Total players in the match (e.g., 1200) */
  totalPlayers: number;
  /** Phase controller shared value */
  phase: SharedValue<number>;
}

export const RankReveal: React.FC<RankRevealProps> = ({
  rank,
  totalPlayers,
  phase,
}) => {
  const translateY = useSharedValue(40);
  const opacity = useSharedValue(0);

  const rankColor = getRankColor(rank, totalPlayers);

  useEffect(() => {
    // Delay matches score animation (~1.5s) + RANK_DELAY_MS
    const revealDelay = 1500 + ANIMATION.RANK_DELAY_MS;

    translateY.value = withDelay(
      revealDelay,
      withTiming(0, {
        duration: ANIMATION.RANK_REVEAL_MS,
        easing: Easing.bezier(
          ANIMATION.GAME_EASING[0],
          ANIMATION.GAME_EASING[1],
          ANIMATION.GAME_EASING[2],
          ANIMATION.GAME_EASING[3]
        ),
      })
    );

    opacity.value = withDelay(
      revealDelay,
      withTiming(1, {
        duration: ANIMATION.RANK_REVEAL_MS,
        easing: Easing.bezier(0.0, 0.0, 0.2, 1),
      })
    );

  }, [rank, totalPlayers]);

  const containerStyle = useAnimatedStyle(() => {
    const phaseGate = phase.value >= AnimationPhase.RANK_REVEAL ? 1 : 0;

    return {
      transform: [{ translateY: translateY.value }],
      opacity: Math.min(opacity.value, phaseGate),
    };
  });

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Text style={[styles.hashSymbol, { color: rankColor }]}>#</Text>
      <Text style={[styles.rankNumber, { color: rankColor }]}>
        {rank}
      </Text>
      <Text style={styles.separator}> of </Text>
      <Text style={styles.totalPlayers}>
        {totalPlayers.toLocaleString()}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginVertical: SPACING.lg,
  },
  hashSymbol: {
    fontSize: FONT_SIZES.heading,
    fontWeight: FONT_WEIGHTS.extrabold,
  },
  rankNumber: {
    fontSize: FONT_SIZES.hero,
    fontWeight: FONT_WEIGHTS.black,
    textShadowColor: 'rgba(255, 215, 0, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  separator: {
    fontSize: FONT_SIZES.title,
    fontWeight: FONT_WEIGHTS.regular,
    color: COLORS.textSecondary,
    marginHorizontal: 4,
  },
  totalPlayers: {
    fontSize: FONT_SIZES.title,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
  },
});
