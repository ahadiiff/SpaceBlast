import { useGame } from "@/lib/stores/useGame";
import { useAudio } from "@/lib/stores/useAudio";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface GameUIProps {
  onRestart: () => void;
}

export default function GameUI({ onRestart }: GameUIProps) {
  const { phase, currentScore, finalScore, highScore } = useGame();
  const { toggleMute, isMuted } = useAudio();

  return (
    <>
      {/* Score Display - Always visible during gameplay */}
      {phase === 'playing' && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          color: '#ffffff',
          fontSize: '24px',
          fontWeight: 'bold',
          textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
          zIndex: 10,
          fontFamily: 'monospace'
        }}>
          <div>Score: {currentScore}</div>
        </div>
      )}

      {/* Controls Display */}
      {phase === 'playing' && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          color: '#ffffff',
          fontSize: '14px',
          textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
          zIndex: 10,
          fontFamily: 'Inter, sans-serif'
        }}>
          <div>← → or A/D: Move</div>
          <div>SPACE: Shoot</div>
        </div>
      )}

      {/* Sound Toggle */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 10
      }}>
        <Button
          onClick={toggleMute}
          variant="outline"
          size="sm"
          style={{
            backgroundColor: 'rgba(0,0,0,0.7)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: '#ffffff'
          }}
        >
          {isMuted ? '🔇' : '🔊'}
        </Button>
      </div>

      {/* Game Over Screen */}
      {phase === 'ended' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 20
        }}>
          <Card style={{
            backgroundColor: 'rgba(20,20,40,0.95)',
            border: '2px solid #4444ff',
            minWidth: '300px'
          }}>
            <CardContent className="pt-6 text-center">
              <h2 style={{
                color: '#ff4444',
                fontSize: '32px',
                fontWeight: 'bold',
                marginBottom: '20px',
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
              }}>
                GAME OVER
              </h2>
              
              <div style={{
                color: '#ffffff',
                fontSize: '20px',
                marginBottom: '30px',
                fontFamily: 'monospace'
              }}>
                <div style={{ marginBottom: '10px' }}>
                  Final Score: {finalScore}
                </div>
                <div style={{ color: '#ffdd44' }}>
                  High Score: {highScore}
                </div>
              </div>

              <Button
                onClick={onRestart}
                style={{
                  backgroundColor: '#4444ff',
                  color: '#ffffff',
                  fontSize: '18px',
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#6666ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#4444ff';
                }}
              >
                Restart Game
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Loading/Ready State */}
      {phase === 'ready' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 15,
          color: '#ffffff',
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '20px', fontSize: '48px' }}>🚀</div>
            <div>SPACE SHOOTER</div>
            <div style={{ fontSize: '16px', marginTop: '10px', opacity: 0.7 }}>
              Loading...
            </div>
          </div>
        </div>
      )}
    </>
  );
}
