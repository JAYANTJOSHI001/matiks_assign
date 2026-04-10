import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withRepeat,
  withDelay,
  Easing,
  interpolate,
  type SharedValue,
} from 'react-native-reanimated';
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING, BORDER_RADIUS, ANIMATION } from '../constants/theme';
import { AnimationPhase } from '../types';

interface ComboBadgeProps {
  /** Number of consecutive correct answers */
  combo: number;
  /** Phase controller shared value */
  phase: SharedValue<number>;
}

export const ComboBadge: React.FC<ComboBadgeProps> = ({ combo, phase }) => {
  const badgeScale = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);

  useEffect(() => {
    const entryDelay = 1500;

    badgeOpacity.value = withDelay(entryDelay, withTiming(1, { duration: 200 }));

    badgeScale.value = withDelay(
      entryDelay,
      withSequence(
        withSpring(1.15, ANIMATION.BADGE_SPRING_IN),
        withSpring(1.0, ANIMATION.BADGE_SPRING_SETTLE)
      )
    );

    // Start flame pulse after entry completes
    const pulseDelay = entryDelay + 500;

    flameScale.value = withDelay(
      pulseDelay,
      withRepeat(
        withTiming(1.2, {
          duration: ANIMATION.FLAME_PULSE_MS,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,  // infinite repetitions
        true  // reverse — cleaner than withSequence for oscillation
      )
    );

    flameOpacity.value = withDelay(
      pulseDelay,
      withRepeat(
        withTiming(0.6, {
          duration: ANIMATION.FLAME_PULSE_MS,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      )
    );
  }, [combo]);

  const badgeStyle = useAnimatedStyle(() => {
    const phaseOpacity = phase.value >= AnimationPhase.SCORE_COMPLETE ? 1 : 0;
    return {
      transform: [{ scale: badgeScale.value }],
      opacity: Math.min(badgeOpacity.value, phaseOpacity),
    };
  });

  /**
   * Flame emoji gets its own animated style for the continuous pulse.
   * Separated from badge so the badge itself stays still after entry.
   */
  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
    opacity: flameOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, badgeStyle]}>
      <Animated.Text style={[styles.flame, flameStyle]}>🔥</Animated.Text>
      <Text style={styles.text}>
        {combo} Combo Streak!
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 159, 67, 0.12)',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 159, 67, 0.25)',
    alignSelf: 'center',
    marginVertical: SPACING.md,
  },
  flame: {
    fontSize: 28,
    marginRight: SPACING.sm,
  },
  text: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.combo,
    letterSpacing: 0.5,
  },
});
