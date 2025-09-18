export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  health: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  health: number;
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: {
    x: number;
    y: number;
  };
}

export interface GameCallbacks {
  onHit: () => void;
  onGameOver: () => void;
  onScoreIncrease: (score: number) => void;
}

export interface GameState {
  phase: 'ready' | 'playing' | 'ended';
  score: number;
  enemies: Enemy[];
  bullets: Bullet[];
  player: Player;
}
