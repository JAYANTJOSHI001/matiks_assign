import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, StatusBar, Dimensions, AppState } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { ScoreCounter } from '../components/ScoreCounter';
import { ComboBadge } from '../components/ComboBadge';
import { RankReveal } from '../components/RankReveal';
import { ShareButton } from '../components/ShareButton';
import { BackgroundGlow } from '../components/BackgroundGlow';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { SkiaConfetti } from '../components/SkiaConfetti';
import { COLORS, SPACING } from '../constants/theme';
import { ScoreData, AnimationPhase } from '../types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const GAME_RESULT: ScoreData = {
  score: 2840,
  combo: 7,
  rank: 3,
  totalPlayers: 1200,
};

export const ScoreRevealScreen: React.FC = () => {

  const [animationKey, setAnimationKey] = useState(0);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      // When app comes back to foreground, reset animation
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        setAnimationKey((prev) => prev + 1);
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, []);

  const handleShare = () => {
    // In production: trigger share sheet / deep link
    console.log('Share result tapped');
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.backgroundDark} />

      {/* Background gradient approximation using layered views */}
      <View style={styles.backgroundGradient}>
        <View style={styles.gradientTop} />
        <View style={styles.gradientBottom} />
      </View>

      { }
      <AnimatedContent key={animationKey} handleShare={handleShare} />
    </View>
  );
};

const AnimatedContent: React.FC<{ handleShare: () => void }> = ({ handleShare }) => {
  const phase = useSharedValue<number>(AnimationPhase.SCORE_ANIMATING);

  return (
    <>
      {/* Background glow (absolute positioned behind score) */}
      <BackgroundGlow phase={phase} />

      {/* Confetti overlays */}
      <ConfettiCanvas phase={phase} />
      <SkiaConfetti phase={phase} />

      {/* Main content */}
      <View style={styles.content}>
        {/* Score counter — starts immediately on mount */}
        <ScoreCounter
          targetScore={GAME_RESULT.score}
          phase={phase}
        />

        {/* Combo badge — appears when phase >= 1 */}
        <ComboBadge
          combo={GAME_RESULT.combo}
          phase={phase}
        />

        {/* Rank reveal — slides in when phase >= 2 */}
        <RankReveal
          rank={GAME_RESULT.rank}
          totalPlayers={GAME_RESULT.totalPlayers}
          phase={phase}
        />

        {/* Share CTA — appears when phase >= 3 */}
        <ShareButton
          phase={phase}
          onPress={handleShare}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  gradientTop: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  gradientBottom: {
    flex: 1,
    backgroundColor: COLORS.backgroundLight,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SCREEN_HEIGHT * 0.08,
  },
});
