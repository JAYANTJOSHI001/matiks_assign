import React, { useEffect } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
  type SharedValue,
} from 'react-native-reanimated';
import { COLORS, FONT_SIZES, FONT_WEIGHTS, ANIMATION } from '../constants/theme';
import { AnimationPhase } from '../types';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

function formatNumber(n: number): string {
  'worklet';
  const rounded = Math.round(n);
  const str = rounded.toString();
  let result = '';
  let count = 0;
  for (let i = str.length - 1; i >= 0; i--) {
    if (count > 0 && count % 3 === 0) {
      result = ',' + result;
    }
    result = str[i] + result;
    count++;
  }
  return result;
}

interface ScoreCounterProps {
  /** Target score to animate to */
  targetScore: number;
  /** Shared phase controller — set to SCORE_COMPLETE when done */
  phase: SharedValue<number>;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({
  targetScore,
  phase,
}) => {
  const displayScore = useSharedValue(0);
  const scoreScale = useSharedValue(0.8);
  const scoreOpacity = useSharedValue(0);

  useEffect(() => {
    // Fade in + scale up on mount
    scoreOpacity.value = withTiming(1, { duration: 300 });
    scoreScale.value = withSpring(1, { damping: 12, stiffness: 100 });

    // Start the score count-up after a brief delay for dramatic effect
    displayScore.value = withDelay(
      200,
      withSpring(targetScore, ANIMATION.SCORE_SPRING, (finished) => {
        'worklet';
        if (finished) {
          // Scale pulse to punctuate completion
          scoreScale.value = withSequence(
            withSpring(1.08, { damping: 8, stiffness: 150 }),
            withSpring(1.0, { damping: 12, stiffness: 100 })
          );

          /**
           * Chain ALL phase transitions in a single withSequence assignment.
           * This prevents the race condition where setting phase.value twice
           * would overwrite the first animation.
           *
           * Timeline:
           *   t=0ms:   phase → 1 (SCORE_COMPLETE) → combo + confetti + glow
           *   t=200ms: phase → 2 (RANK_REVEAL)    → rank slides up
           *   t=900ms: phase → 3 (SHARE_VISIBLE)  → share button appears
           */
          phase.value = withSequence(
            withTiming(AnimationPhase.SCORE_COMPLETE, { duration: 10 }),
            withDelay(
              ANIMATION.RANK_DELAY_MS,
              withTiming(AnimationPhase.RANK_REVEAL, { duration: 10 })
            ),
            withDelay(
              ANIMATION.SHARE_DELAY_MS,
              withTiming(AnimationPhase.SHARE_VISIBLE, { duration: 10 })
            )
          );
        }
      })
    );
  }, [targetScore]);

  /**
   * `useAnimatedProps` drives the TextInput's `text` prop directly on the
   * UI thread. This is the recommended Reanimated pattern for displaying
   * animated numeric values without causing React re-renders.
   *
   * We use a worklet-safe `formatNumber` instead of `toLocaleString`
   * because worklets run on the UI thread where standard JS APIs
   * may not be available.
   */
  const animatedProps = useAnimatedProps(() => {
    return {
      text: formatNumber(displayScore.value),
    } as any;
  });

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scoreScale.value }],
    opacity: scoreOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Animated.Text style={styles.label}>SCORE</Animated.Text>
      <AnimatedTextInput
        editable={false}
        style={styles.score}
        animatedProps={animatedProps}
        defaultValue="0"
        underlineColorAndroid="transparent"
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: FONT_SIZES.caption,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textMuted,
    letterSpacing: 4,
    marginBottom: 4,
  },
  score: {
    fontSize: FONT_SIZES.mega,
    fontWeight: FONT_WEIGHTS.black,
    color: COLORS.score,
    textAlign: 'center',
    padding: 0,
    // Text shadow for neon glow effect
    textShadowColor: COLORS.scoreGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
});
