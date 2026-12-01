import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Dice5, Trophy, RotateCcw, ArrowLeft, Sparkles } from 'lucide-react';

export const LudoGameScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { currentUser, setCurrentUser } = useMomi();
  const [diceValue, setDiceValue] = useState<number>(6);
  const [rolling, setRolling] = useState(false);
  const [playerTokenPos, setPlayerTokenPos] = useState(0);
  const [botTokenPos, setBotTokenPos] = useState(0);
  const [turn, setTurn] = useState<'player' | 'bot'>('player');
  const [gameMessage, setGameMessage] = useState('Roll the dice to start your turn!');
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const rollDice = () => {
    if (rolling || gameOver || turn !== 'player') return;
    setRolling(true);
    setTimeout(() => {
      const rolled = Math.floor(Math.random() * 6) + 1;
      setDiceValue(rolled);
      setRolling(false);
      
      const newPos = Math.min(50, playerTokenPos + rolled);
      setPlayerTokenPos(newPos);

      if (newPos >= 50) {
        setGameOver(true);
        setWinner(currentUser.name);
        setCurrentUser(u => ({ ...u, walletBalance: u.walletBalance + 200 }));
        setGameMessage('🎉 You won the Ludo match and earned 200 Credits!');
      } else {
        setGameMessage(`You rolled a ${rolled}! Bot's turn...`);
        setTurn('bot');
        setTimeout(() => {
          const botRolled = Math.floor(Math.random() * 6) + 1;
          const newBotPos = Math.min(50, botTokenPos + botRolled);
          setBotTokenPos(newBotPos);
          if (newBotPos >= 50) {
            setGameOver(true);
            setWinner('AI Bot');
            setGameMessage('🤖 AI Bot won the match. Better luck next time!');
          } else {
            setGameMessage(`Bot rolled a ${botRolled}. Your turn!`);
            setTurn('player');
          }
        }, 1200);
      }
    }, 600);
  };

  const resetGame = () => {
    setPlayerTokenPos(0);
    setBotTokenPos(0);
    setGameOver(false);
    setWinner(null);
    setTurn('player');
    setGameMessage('Game reset. Roll the dice!');
  };

  return (
    <div className="w-full p-4 pb-20 flex flex-col items-center">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-zinc-300 hover:text-white bg-zinc-900 px-3 py-1.5 rounded-xl text-xs">
          <ArrowLeft className="w-4 h-4" /> Back to Arcade
        </button>
        <span className="font-bold text-sm text-emerald-400">🎲 Momi Ludo 3D Arena</span>
      </div>

      {/* Game Board Simulation */}
      <div className="w-full max-w-sm aspect-square bg-zinc-900 border-2 border-emerald-500/40 rounded-3xl p-4 flex flex-col justify-between relative shadow-2xl overflow-hidden">
        
        {/* Bot Info */}
        <div className="flex items-center justify-between bg-zinc-950/80 p-2.5 rounded-xl">
          <span className="text-xs font-bold text-rose-400">🤖 AI Bot (Position: {botTokenPos}/50)</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${turn === 'bot' ? 'bg-rose-600 text-white animate-pulse' : 'bg-zinc-800 text-zinc-400'}`}>
            {turn === 'bot' ? 'Rolling...' : 'Waiting'}
          </span>
        </div>

        {/* Board Track Visual */}
        <div className="my-auto py-6 flex flex-col items-center justify-center gap-4">
          <div className="w-full bg-zinc-950 h-12 rounded-2xl border border-zinc-800 flex items-center justify-between px-4 relative">
            <span className="text-[10px] text-zinc-500">START</span>
            <div className="absolute left-0 right-0 flex justify-around">
              <span className={`w-4 h-4 rounded-full bg-emerald-500 transition-all ${playerTokenPos > 0 ? 'scale-125 ring-4 ring-emerald-500/30' : ''}`} title="Player"></span>
              <span className={`w-4 h-4 rounded-full bg-rose-500 transition-all ${botTokenPos > 0 ? 'scale-125 ring-4 ring-rose-500/30' : ''}`} title="Bot"></span>
            </div>
            <span className="text-[10px] text-emerald-400 font-bold">HOME (50)</span>
          </div>

          <p className="text-xs text-center text-zinc-300 font-medium bg-zinc-950/60 px-4 py-2 rounded-xl w-full">
            {gameMessage}
          </p>
        </div>

        {/* Player Info & Dice Roll */}
        <div className="flex items-center justify-between bg-zinc-950/80 p-2.5 rounded-xl">
          <span className="text-xs font-bold text-emerald-450 text-emerald-400">{currentUser.name} (Pos: {playerTokenPos}/50)</span>
          
          {!gameOver ? (
            <button
              onClick={rollDice}
              disabled={rolling || turn !== 'player'}
              className={`px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 ${rolling ? 'opacity-50' : ''}`}
            >
              <Dice5 className={`w-4 h-4 ${rolling ? 'animate-spin' : ''}`} />
              <span>{rolling ? 'Rolling...' : `Roll (${diceValue})`}</span>
            </button>
          ) : (
            <button
              onClick={resetGame}
              className="px-3 py-1.5 bg-amber-500 text-zinc-950 font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Play Again
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
