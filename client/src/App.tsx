import { Suspense, useEffect } from "react";
import { useAudio } from "./lib/stores/useAudio";
import { useGame } from "./lib/stores/useGame";
import Game from "./components/Game";
import "@fontsource/inter";

function App() {
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  const { phase } = useGame();

  // Initialize audio assets
  useEffect(() => {
    const bgMusic = new Audio("/sounds/background.mp3");
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    
    const hitAudio = new Audio("/sounds/hit.mp3");
    hitAudio.volume = 0.5;
    
    const successAudio = new Audio("/sounds/success.mp3");
    successAudio.volume = 0.7;

    setBackgroundMusic(bgMusic);
    setHitSound(hitAudio);
    setSuccessSound(successAudio);

    console.log("Audio assets initialized");
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative', 
      overflow: 'hidden',
      backgroundColor: '#000011'
    }}>
      <Suspense fallback={
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          color: 'white',
          fontSize: '24px'
        }}>
          Loading Space Shooter...
        </div>
      }>
        <Game />
      </Suspense>
    </div>
  );
}

export default App;
