import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { CircleDot, ArrowLeft, RotateCcw, Trophy } from 'lucide-react';

export const PoolGameScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { currentUser, setCurrentUser } = useMomi();
  const [shotPower, setShotPower] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [message, setMessage] = useState('Aim your cue stick and adjust power to break!');
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const takeShot = () => {
    setIsPlaying(true);
    setTimeout(() => {
      const pocketed = Math.random() > 0.3;
      if (pocketed) {
        const newScore = score + 1;
        setScore(newScore);
        if (newScore >= 5) {
          setGameOver(true);
          setCurrentUser(u => ({ ...u, walletBalance: u.walletBalance + 300 }));
          setMessage('🎉 Amazing! You potted the 8-Ball and won 300 Credits!');
        } else {
          setMessage(`Nice shot! Ball potted. Total: ${newScore}/5. Take next shot.`);
        }
      } else {
        setMessage('Missed! Cue ball in hand for opponent.');
      }
      setIsPlaying(false);
    }, 800);
  };

  return (
    <div className="w-full p-4 pb-20 flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-zinc-300 hover:text-white bg-zinc-900 px-3 py-1.5 rounded-xl text-xs">
          <ArrowLeft className="w-4 h-4" /> Back to Arcade
        </button>
        <span className="font-bold text-sm text-amber-400">🎱 8-Ball Pool Showdown</span>
      </div>

      <div className="w-full max-w-sm aspect-[3/4] bg-zinc-900 border-2 border-amber-500/40 rounded-3xl p-4 flex flex-col justify-between relative shadow-2xl overflow-hidden">
        
        {/* Pool Table Graphic */}
        <div className="w-full flex-1 bg-emerald-950/80 rounded-2xl border-4 border-emerald-800 relative flex items-center justify-center p-4 overflow-hidden shadow-inner">
          <div className="absolute inset-2 border-2 border-emerald-700/40 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-amber-500 mx-auto mb-2 flex items-center justify-center text-zinc-950 font-bold shadow-lg">
                8
              </div>
              <span className="text-xs text-emerald-200 font-semibold">Potted: {score}/5</span>
            </div>
          </div>
        </div>

        {/* Message */}
        <p className="text-xs text-center text-zinc-300 my-3 bg-zinc-950/60 p-2.5 rounded-xl">
          {message}
        </p>

        {/* Controls */}
        {!gameOver ? (
          <div className="space-y-3 bg-zinc-950/80 p-3 rounded-2xl">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Shot Power</span>
              <span className="text-amber-400 font-bold">{shotPower}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={shotPower}
              onChange={(e) => setShotPower(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <button
              onClick={takeShot}
              disabled={isPlaying}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold text-xs rounded-xl shadow transition"
            >
              {isPlaying ? 'Taking Shot...' : 'Strike Cue Ball 🎯'}
            </button>
          </div>
        ) : (
          <button
            onClick={() => { setScore(0); setGameOver(false); setMessage('Game reset. Take your shot!'); }}
            className="w-full py-2.5 bg-amber-500 text-zinc-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1"
          >
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>
        )}

      </div>
    </div>
  );
};
