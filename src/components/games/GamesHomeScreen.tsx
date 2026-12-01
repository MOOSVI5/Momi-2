import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Gamepad2, Trophy, Dice5, CircleDot, Play, Sparkles } from 'lucide-react';
import { LudoGameScreen } from './LudoGameScreen';
import { PoolGameScreen } from './PoolGameScreen';

export const GamesHomeScreen: React.FC = () => {
  const [activeGame, setActiveGame] = useState<'none' | 'ludo' | 'pool'>('none');
  const { currentUser } = useMomi();

  if (activeGame === 'ludo') {
    return <LudoGameScreen onBack={() => setActiveGame('none')} />;
  }

  if (activeGame === 'pool') {
    return <PoolGameScreen onBack={() => setActiveGame('none')} />;
  }

  return (
    <div className="w-full p-4 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900/60 via-teal-900/50 to-amber-900/60 border border-emerald-500/40 p-4 rounded-3xl mb-6 shadow-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">Momi Arcade Arena</span>
          <h2 className="text-xl font-bold text-white mt-1">Play & Win Credits</h2>
          <p className="text-xs text-zinc-300 mt-0.5">Staked credit matches, Ludo tournaments, and 8-Ball pool showdowns!</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-zinc-400 block">Your Wallet</span>
          <span className="text-emerald-400 font-bold text-sm">🪙 {currentUser.walletBalance} Credits</span>
        </div>
      </div>

      {/* Game Cards */}
      <div className="space-y-4">
        {/* Ludo Game Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg">
              <Dice5 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Momi Ludo 3D</h3>
              <p className="text-xs text-zinc-400">Dice animations, safe squares & captures. 2-token win rule.</p>
              <span className="text-[10px] text-emerald-400 font-semibold mt-1 inline-block">Stakes: 50 - 5,000 Credits</span>
            </div>
          </div>
          <button 
            onClick={() => setActiveGame('ludo')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" /> Play
          </button>
        </div>

        {/* 8-Ball Pool Game Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-lg">
              <CircleDot className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">8-Ball Pool Showdown</h3>
              <p className="text-xs text-zinc-400">Rack physics, solids & stripes, fouls & ball-in-hand.</p>
              <span className="text-[10px] text-amber-400 font-semibold mt-1 inline-block">Stakes: 100 - 10,000 Credits</span>
            </div>
          </div>
          <button 
            onClick={() => setActiveGame('pool')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" /> Play
          </button>
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="mt-6 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-white">Arcade Champions Leaderboard</h3>
          </div>
          <span className="text-[10px] text-zinc-400">Weekly Reset</span>
        </div>

        <div className="space-y-2 text-xs">
          {[
            { rank: 1, name: 'Zayn Malik', score: '14,250 🪙', badge: '👑' },
            { rank: 2, name: 'Hamza Gaming', score: '11,800 🪙', badge: '🥈' },
            { rank: 3, name: 'Bilal Ahmed', score: '9,450 🪙', badge: '🥉' },
          ].map((item) => (
            <div key={item.rank} className="flex items-center justify-between bg-zinc-950/60 p-2.5 rounded-xl">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-emerald-400 w-4">#{item.rank}</span>
                <span className="font-semibold text-zinc-200">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-300">{item.score}</span>
                <span>{item.badge}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
