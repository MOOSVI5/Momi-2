import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Wifi, Battery, Signal, Download } from 'lucide-react';

export const AndroidFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { themeMode, colorPalette } = useMomi();
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const [showInstallModal, setShowInstallModal] = useState(false);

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
      {/* Top install reminder banner for smartphone users */}
      <div className="hidden sm:flex items-center gap-2 mb-2 px-4 py-1.5 bg-emerald-950/80 border border-emerald-500/30 rounded-full text-emerald-300 text-xs shadow-md">
        <span>📱 Smartphone Web App Ready</span>
        <button
          onClick={() => setShowInstallModal(true)}
          className="underline font-bold hover:text-white transition"
        >
          How to install on phone
        </button>
      </div>

      <div className="relative shadow-2xl sm:rounded-[48px] overflow-hidden border-0 sm:border-[8px] border-zinc-900 bg-black w-full sm:max-w-[420px] h-screen sm:h-[860px] flex flex-col">
        
        {/* Smartphone Status Bar */}
        <div className="absolute top-0 left-0 right-0 h-7 bg-zinc-950/90 backdrop-blur-md z-50 px-6 flex items-center justify-between text-zinc-400 text-[11px] shrink-0">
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
        <div className={`w-full flex-1 pt-7 pb-5 overflow-y-auto relative no-scrollbar ${getPaletteBg()}`}>
          {children}
        </div>

        {/* Smartphone Gesture Navigation Pill */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-zinc-500/40 rounded-full z-50 pointer-events-none"></div>
      </div>

      {showInstallModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full text-zinc-100 shadow-2xl">
            <h3 className="font-bold text-base mb-2 text-emerald-400">Install Momi on Your Smartphone</h3>
            <p className="text-xs text-zinc-300 mb-4">
              Momi is built as a progressive web app for smartphones. Add it to your home screen for instant full-screen access:
            </p>
            <div className="space-y-2 text-xs text-zinc-400 mb-5 bg-zinc-950 p-3 rounded-2xl border border-zinc-800">
              <p><strong className="text-white">iPhone (Safari):</strong> Tap the Share button ↗ and select &quot;Add to Home Screen&quot;.</p>
              <p><strong className="text-white">Android / Mobile (Chrome):</strong> Tap the Menu icon ⋮ and select &quot;Install app&quot; or &quot;Add to Home screen&quot;.</p>
            </div>
            <button
              onClick={() => setShowInstallModal(false)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
