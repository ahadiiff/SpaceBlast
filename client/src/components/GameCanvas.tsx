import { useEffect, useRef, useCallback } from "react";
import { useGame } from "@/lib/stores/useGame";
import { useAudio } from "@/lib/stores/useAudio";
import { GameEngine } from "@/lib/gameEngine";

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);
  const animationFrameRef = useRef<number>();
  
  const { phase, end, updateScore, loadHighScore } = useGame();
  const { playHit, playSuccess } = useAudio();

  // Handle keyboard input
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!gameEngineRef.current) return;
    
    const engine = gameEngineRef.current;
    
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        engine.setPlayerMovement('left', true);
        console.log("Left key pressed");
        break;
      case 'ArrowRight':
      case 'KeyD':
        engine.setPlayerMovement('right', true);
        console.log("Right key pressed");
        break;
      case 'Space':
        event.preventDefault();
        engine.shootBullet();
        console.log("Space key pressed - shooting");
        break;
    }
  }, []);

  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    if (!gameEngineRef.current) return;
    
    const engine = gameEngineRef.current;
    
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        engine.setPlayerMovement('left', false);
        console.log("Left key released");
        break;
      case 'ArrowRight':
      case 'KeyD':
        engine.setPlayerMovement('right', false);
        console.log("Right key released");
        break;
    }
  }, []);

  // Load high score on mount
  useEffect(() => {
    loadHighScore();
  }, [loadHighScore]);

  // Initialize game engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Create game engine
    gameEngineRef.current = new GameEngine(canvas, ctx, {
      onHit: () => {
        playHit();
        console.log("Enemy hit!");
      },
      onGameOver: () => {
        console.log("Game Over!");
        const finalScore = gameEngineRef.current?.getScore() || 0;
        end(finalScore);
      },
      onScoreIncrease: (score) => {
        playSuccess();
        updateScore(score);
        console.log("Score increased:", score);
      }
    });

    console.log("Game engine initialized");

    // Handle window resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (gameEngineRef.current) {
        gameEngineRef.current.resize(canvas.width, canvas.height);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [playHit, playSuccess, end]);

  // Game loop
  useEffect(() => {
    if (phase !== 'playing' || !gameEngineRef.current) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    const gameLoop = () => {
      if (gameEngineRef.current && phase === 'playing') {
        gameEngineRef.current.update();
        gameEngineRef.current.render();
        animationFrameRef.current = requestAnimationFrame(gameLoop);
      }
    };

    gameLoop();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [phase]);

  // Keyboard event listeners
  useEffect(() => {
    if (phase === 'playing') {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
      };
    }
  }, [phase, handleKeyDown, handleKeyUp]);

  // Reset game when restarting
  useEffect(() => {
    if (phase === 'ready' && gameEngineRef.current) {
      gameEngineRef.current.reset();
      console.log("Game reset");
    }
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        backgroundColor: '#000011',
        cursor: 'none'
      }}
    />
  );
}
