import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';

/**
 * GameLoop Component
 * 
 * Invisible component that runs the game tick every second.
 * This component has no UI, it just runs the game logic in the background.
 */
function GameLoop() {
  useEffect(() => {
    // Run tick every 1000ms (1 second)
    const interval = setInterval(() => {
      useGameStore.getState().tick(1);
    }, 1000);

    // Cleanup on unmount
    return () => clearInterval(interval);
  }, []);

  // This component renders nothing
  return null;
}

export default GameLoop;

