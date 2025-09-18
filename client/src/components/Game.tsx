import { useEffect, useRef } from "react";
import { useGame } from "@/lib/stores/useGame";
import { useAudio } from "@/lib/stores/useAudio";
import GameCanvas from "./GameCanvas";
import GameUI from "./GameUI";

export default function Game() {
  const { phase, start, restart } = useGame();
  const { backgroundMusic, isMuted } = useAudio();
  const gameStartedRef = useRef(false);

  // Start background music when game begins
  useEffect(() => {
    if (phase === "playing" && backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(console.log);
    } else if (backgroundMusic) {
      backgroundMusic.pause();
    }
  }, [phase, backgroundMusic, isMuted]);

  // Auto-start the game on first load
  useEffect(() => {
    if (phase === "ready" && !gameStartedRef.current) {
      gameStartedRef.current = true;
      start();
    }
  }, [phase, start]);

  const handleRestart = () => {
    gameStartedRef.current = true;
    restart();
    // Small delay to ensure state is updated
    setTimeout(() => start(), 100);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <GameCanvas />
      <GameUI onRestart={handleRestart} />
    </div>
  );
}
