import React, { useMemo } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useFrameCallback,
  SharedValue,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import { AnimationPhase } from '../types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PARTICLE_COUNT = 30;
const GRAVITY = 0.4;
const AIR_RESISTANCE = 0.99;
const FADE_THRESHOLD = SCREEN_HEIGHT * 0.5;

interface ConfettiCanvasProps {
  /** Phase controller — triggers at phase >= SCORE_COMPLETE */
  phase: SharedValue<number>;
}

/**
 * Generates initial particle state with random trajectory.
 */
function createParticleInitials() {
  const particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      // Start from center-top area
      x: SCREEN_WIDTH * 0.3 + Math.random() * SCREEN_WIDTH * 0.4,
      y: SCREEN_HEIGHT * 0.25 + Math.random() * 40 - 20,
      // Random burst velocity
      vx: (Math.random() - 0.5) * 12,
      vy: -(Math.random() * 8 + 4), // upward burst
      rotation: Math.random() * 360,
      angularVelocity: (Math.random() - 0.5) * 8,
      color: COLORS.confettiColors[
        Math.floor(Math.random() * COLORS.confettiColors.length)
      ],
      size: 6 + Math.random() * 8,
      isRect: Math.random() > 0.5,
    });
  }
  return particles;
}


const ConfettiParticle: React.FC<{
  x: SharedValue<number>;
  y: SharedValue<number>;
  rotation: SharedValue<number>;
  opacity: SharedValue<number>;
  color: string;
  size: number;
  isRect: boolean;
}> = React.memo(({ x, y, rotation, opacity, color, size, isRect }) => {
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: isRect ? size * 1.4 : size,
          backgroundColor: color,
          borderRadius: isRect ? 2 : size / 2,
        },
        style,
      ]}
    />
  );
});

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ phase }) => {
  const initials = useMemo(() => createParticleInitials(), []);

  // Pre-allocate all shared values for each particle
  const particleXs = initials.map((p) => useSharedValue(p.x));
  const particleYs = initials.map((p) => useSharedValue(p.y));
  const particleRotations = initials.map((p) => useSharedValue(p.rotation));
  const particleOpacities = initials.map(() => useSharedValue(0));

  // Store mutable velocity state in shared values for worklet access
  const particleVxs = initials.map((p) => useSharedValue(p.vx));
  const particleVys = initials.map((p) => useSharedValue(p.vy));
  const angularVelocities = initials.map((p) =>
    useSharedValue(p.angularVelocity)
  );

  const hasTriggered = useSharedValue(0);


  useFrameCallback(() => {
    'worklet';

    // Only start when score is complete
    if (phase.value < AnimationPhase.SCORE_COMPLETE) return;

    // Make particles visible on first trigger
    if (hasTriggered.value === 0) {
      hasTriggered.value = 1;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particleOpacities[i].value = 1;
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Apply gravity (constant downward acceleration)
      particleVys[i].value += GRAVITY;

      // Apply air resistance (velocity decay)
      particleVxs[i].value *= AIR_RESISTANCE;

      // Update position
      particleXs[i].value += particleVxs[i].value;
      particleYs[i].value += particleVys[i].value;

      // Apply rotation inertia
      particleRotations[i].value += angularVelocities[i].value;

      // Fade out as particle falls below threshold
      if (particleYs[i].value > FADE_THRESHOLD) {
        const fadeProgress =
          (particleYs[i].value - FADE_THRESHOLD) /
          (SCREEN_HEIGHT - FADE_THRESHOLD);
        particleOpacities[i].value = Math.max(0, 1 - fadeProgress);
      }
    }
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {initials.map((p, i) => (
        <ConfettiParticle
          key={i}
          x={particleXs[i]}
          y={particleYs[i]}
          rotation={particleRotations[i]}
          opacity={particleOpacities[i]}
          color={p.color}
          size={p.size}
          isRect={p.isRect}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
});
