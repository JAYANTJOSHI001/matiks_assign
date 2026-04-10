export interface ScoreData {
  /** Final score to animate to (e.g., 2840) */
  score: number;
  /** Combo streak count (e.g., 7) */
  combo: number;
  /** Player's rank position (e.g., 3) */
  rank: number;
  /** Total number of players in the match (e.g., 1200) */
  totalPlayers: number;
}

export enum AnimationPhase {
  SCORE_ANIMATING = 0,
  SCORE_COMPLETE = 1,
  RANK_REVEAL = 2,
  SHARE_VISIBLE = 3,
}

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  angularVelocity: number;
  color: string;
  size: number;
  opacity: number;
  shape: 'rect' | 'circle';
}
