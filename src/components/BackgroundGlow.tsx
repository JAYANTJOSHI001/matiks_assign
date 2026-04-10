import React, { useEffect } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import { COLORS, ANIMATION } from '../constants/theme';
import { AnimationPhase } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GLOW_SIZE = SCREEN_WIDTH * 1.2;

interface BackgroundGlowProps {
  /** Phase controller shared value */
  phase: SharedValue<number>;
}

export const BackgroundGlow: React.FC<BackgroundGlowProps> = ({ phase }) => {
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.5);

  useEffect(() => {
    // Trigger after score completes (~1.5s)
    const triggerDelay = 1500;

    // Flash burst → settle to ambient
    glowOpacity.value = withDelay(
      triggerDelay,
      withSequence(
        withTiming(0.6, { duration: 200, easing: Easing.out(Easing.ease) }),
        withTiming(0.12, { duration: 800, easing: Easing.inOut(Easing.ease) })
      )
    );

    glowScale.value = withDelay(
      triggerDelay,
      withSequence(
        withTiming(1.1, { duration: 200, easing: Easing.out(Easing.ease) }),
        withTiming(1.0, { duration: 800, easing: Easing.inOut(Easing.ease) })
      )
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => {
    const phaseGate = phase.value >= AnimationPhase.SCORE_COMPLETE ? 1 : 0;
    return {
      opacity: glowOpacity.value * phaseGate,
      transform: [{ scale: glowScale.value }],
    };
  });

  return <Animated.View style={[styles.glow, glowStyle]} />;
};

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    width: GLOW_SIZE,
    height: GLOW_SIZE,
    borderRadius: GLOW_SIZE / 2,
    backgroundColor: COLORS.scoreGlow,
    // Multi-layer shadow for depth
    shadowColor: COLORS.score,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 60,
    elevation: 0, // Android doesn't support colored shadows well
    // Center in parent
    alignSelf: 'center',
    top: '15%',
  },
});
