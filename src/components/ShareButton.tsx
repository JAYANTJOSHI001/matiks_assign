import React, { useCallback, useEffect } from 'react';
import { StyleSheet, View, Text, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withDelay,
  withSequence,
  interpolate,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  SPACING,
  BORDER_RADIUS,
  ANIMATION,
} from '../constants/theme';
import { AnimationPhase } from '../types';

// Attempt to import expo-haptics — gracefully degrade if unavailable
let triggerHaptic: () => void = () => { };
try {
  const Haptics = require('expo-haptics');
  triggerHaptic = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Silently degrade — haptics not available on this device/environment
    }
  };
} catch {
  // expo-haptics not installed — no-op
}

const BUTTON_WIDTH = Dimensions.get('window').width * 0.75;

interface ShareButtonProps {
  /** Phase controller shared value */
  phase: SharedValue<number>;
  /** Callback when button is pressed */
  onPress?: () => void;
}

export const ShareButton: React.FC<ShareButtonProps> = ({ phase, onPress }) => {
  const buttonScale = useSharedValue(1);
  const buttonOpacity = useSharedValue(0);
  const shimmerX = useSharedValue(-BUTTON_WIDTH);

  useEffect(() => {
    // Fade in after rank reveal completes (~1.5s + 200ms + 500ms + 500ms)
    const entryDelay = 2700;

    buttonOpacity.value = withDelay(
      entryDelay,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.ease) })
    );

    // Start shimmer after button is visible
    shimmerX.value = withDelay(
      entryDelay + 400,
      withRepeat(
        withTiming(BUTTON_WIDTH, {
          duration: ANIMATION.SHIMMER_DURATION_MS,
          easing: Easing.inOut(Easing.ease),
        }),
        -1, // infinite
        false // no reverse — shimmer sweeps one direction then resets
      )
    );
  }, []);

  /**
   * Press handlers run on JS thread (Pressable callbacks are JS-side).
   * Assigning to shared values here automatically schedules the spring
   * animation on the UI thread — this is the standard Reanimated pattern.
   * No 'worklet' directive needed.
   */
  const handlePressIn = useCallback(() => {
    buttonScale.value = withSpring(0.92, ANIMATION.PRESS_SPRING_DOWN);
  }, []);

  const handlePressOut = useCallback(() => {
    buttonScale.value = withSpring(1.0, ANIMATION.PRESS_SPRING_UP);
    triggerHaptic();
    onPress?.();
  }, [onPress]);

  /**
   * Button container — fades in and handles press scale.
   * Phase-gated to ensure it only appears after rank reveal.
   */
  const containerStyle = useAnimatedStyle(() => {
    const phaseGate = phase.value >= AnimationPhase.SHARE_VISIBLE ? 1 : 0;
    return {
      transform: [{ scale: buttonScale.value }],
      opacity: Math.min(buttonOpacity.value, phaseGate),
    };
  });

  /**
   * Shimmer overlay — translates across the button surface with
   * opacity interpolation for premium depth effect.
   * The shimmer is brighter at center and fades at edges.
   */
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }],
    opacity: interpolate(
      shimmerX.value,
      [-BUTTON_WIDTH, 0, BUTTON_WIDTH],
      [0.15, 0.45, 0.15]
    ),
  }));

  return (
    <Animated.View style={[styles.wrapper, containerStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.pressable}
      >
        <View style={styles.buttonInner}>
          {/* Shimmer overlay */}
          <Animated.View style={[styles.shimmer, shimmerStyle]} />
          {/* Button text */}
          <Text style={styles.buttonText}>Share Result</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    marginTop: SPACING.xl,
  },
  pressable: {
    width: BUTTON_WIDTH,
  },
  buttonInner: {
    width: '100%',
    paddingVertical: SPACING.md + 2,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Subtle glow
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: BUTTON_WIDTH * 0.5,
    height: '100%',
    backgroundColor: COLORS.shimmerHighlight,
    borderRadius: BORDER_RADIUS.lg,
  },
  buttonText: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.buttonText,
    letterSpacing: 1,
  },
});
