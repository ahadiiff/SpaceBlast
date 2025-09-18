import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";

interface GameState {
  phase: GamePhase;
  currentScore: number;
  finalScore: number;
  highScore: number;
  
  // Actions
  start: () => void;
  restart: () => void;
  end: (finalScore: number) => void;
  updateScore: (score: number) => void;
  loadHighScore: () => void;
}

export const useGame = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "ready",
    currentScore: 0,
    finalScore: 0,
    highScore: 0,
    
    start: () => {
      set((state) => {
        // Only transition from ready to playing
        if (state.phase === "ready") {
          return { phase: "playing", currentScore: 0 };
        }
        return {};
      });
    },
    
    restart: () => {
      set(() => ({ phase: "ready", currentScore: 0 }));
    },
    
    end: (finalScore: number) => {
      set((state) => {
        // Only transition from playing to ended
        if (state.phase === "playing") {
          const currentHighScore = state.highScore;
          const newHighScore = Math.max(currentHighScore, finalScore);
          
          // Save high score to localStorage
          if (newHighScore > currentHighScore) {
            localStorage.setItem("spaceShooterHighScore", newHighScore.toString());
          }
          
          return { 
            phase: "ended", 
            finalScore: finalScore,
            highScore: newHighScore
          };
        }
        return {};
      });
    },
    
    updateScore: (score: number) => {
      set(() => ({ currentScore: score }));
    },
    
    loadHighScore: () => {
      const savedHighScore = localStorage.getItem("spaceShooterHighScore");
      const highScore = savedHighScore ? parseInt(savedHighScore, 10) : 0;
      set(() => ({ highScore }));
    }
  }))
);
