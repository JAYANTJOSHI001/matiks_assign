import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ScoreRevealScreen } from './src/screens/ScoreRevealScreen';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ScoreRevealScreen />
    </GestureHandlerRootView>
  );
}
