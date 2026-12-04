import React from 'react';
import { useMomi } from '../../context/MomiContext';

export const MobileAppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { themeMode, colorPalette } = useMomi();

  const getPaletteBg = () => {
    switch (colorPalette) {
      case 'white_grey':
        return themeMode === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900';
      case 'gold_emerald':
        return themeMode === 'dark' ? 'bg-slate-950 text-amber-50' : 'bg-amber-50/50 text-emerald-950';
      case 'emerald_maroon':
      default:
        return themeMode === 'dark' ? 'bg-zinc-950 text-emerald-50' : 'bg-emerald-50/40 text-zinc-900';
    }
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950 flex justify-center">
      <div
        className={`w-full max-w-md min-h-screen flex flex-col relative shadow-2xl sm:border-x sm:border-zinc-800/70 ${getPaletteBg()}`}
      >
        {children}
      </div>
    </div>
  );
};
