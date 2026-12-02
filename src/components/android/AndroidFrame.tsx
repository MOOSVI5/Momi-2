import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Wifi, Battery, Signal } from 'lucide-react';

export const AndroidFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { themeMode, colorPalette } = useMomi();
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const getPaletteBg = () => {
    switch (colorPalette) {
      case 'white_grey': return themeMode === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900';
      case 'gold_emerald': return themeMode === 'dark' ? 'bg-slate-950 text-amber-50' : 'bg-amber-50/50 text-emerald-950';
      case 'emerald_maroon':
      default:
        return themeMode === 'dark' ? 'bg-zinc-950 text-emerald-50' : 'bg-emerald-50/40 text-zinc-900';
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-0 sm:p-4">
      <div className="relative shadow-2xl rounded-[48px] overflow-hidden border-[8px] border-zinc-900 bg-black w-full max-w-[420px] h-[860px]">
        
        {/* Android Status Bar */}
        <div className="absolute top-0 left-0 right-0 h-7 bg-zinc-950/90 backdrop-blur-md z-50 px-6 flex items-center justify-between text-zinc-400 text-[11px]">
          <span className="font-semibold">{currentTime}</span>
          <div className="w-20 h-3.5 bg-zinc-900 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-1.5 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-950"></div>
          </div>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Device Screen Content */}
        <div className={`w-full h-full pt-7 pb-5 overflow-y-auto relative no-scrollbar ${getPaletteBg()}`}>
          {children}
        </div>

        {/* Android Gesture Navigation Pill */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-zinc-500/40 rounded-full z-50 pointer-events-none"></div>
      </div>
    </div>
  );
};
