import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { 
  Wifi, Battery, Signal, Smartphone, Monitor, Palette, Moon, Sun, 
  ShieldCheck, Sparkles, RefreshCw, Layers, Terminal
} from 'lucide-react';

export const AndroidFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { 
    androidFrameMode, setAndroidFrameMode, 
    themeMode, setThemeMode, 
    colorPalette, setColorPalette,
    currentUser, setActiveScreen
  } = useMomi();

  const [deviceRotated, setDeviceRotated] = useState(false);
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Color palette CSS classes
  const getPaletteBg = () => {
    switch (colorPalette) {
      case 'white_grey': return themeMode === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900';
      case 'gold_emerald': return themeMode === 'dark' ? 'bg-slate-950 text-amber-50' : 'bg-amber-50/50 text-emerald-950';
      case 'emerald_maroon':
      default:
        return themeMode === 'dark' ? 'bg-zinc-950 text-emerald-50' : 'bg-emerald-50/40 text-zinc-900';
    }
  };

  const getAccentColor = () => {
    switch (colorPalette) {
      case 'white_grey': return 'bg-zinc-800 text-white';
      case 'gold_emerald': return 'bg-amber-500 text-slate-950';
      case 'emerald_maroon':
      default:
        return 'bg-emerald-600 text-white';
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 flex flex-col items-center justify-center p-0 sm:p-4 ${themeMode === 'dark' ? 'bg-zinc-900 text-zinc-100' : 'bg-zinc-200 text-zinc-900'}`}>
      
      {/* Top Web Control Toolbar for Momi Sandbox */}
      <header className="w-full max-w-6xl mb-3 px-4 py-2 bg-zinc-900/90 backdrop-blur-md rounded-xl text-white shadow-lg flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-serif italic text-lg font-bold text-emerald-400 tracking-wider">Momi</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono">v3.4.0 • Android M3</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-zinc-400">
            <span>• Supabase Connected</span>
            <span>• Gemini AI Ready</span>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Palette Selector */}
          <div className="flex items-center gap-1 bg-zinc-800 px-2 py-1 rounded-lg">
            <Palette className="w-3.5 h-3.5 text-emerald-400" />
            <select 
              value={colorPalette} 
              onChange={(e) => setColorPalette(e.target.value as any)}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="emerald_maroon" className="bg-zinc-900">Emerald + Maroon</option>
              <option value="white_grey" className="bg-zinc-900">White + Grey M3</option>
              <option value="gold_emerald" className="bg-zinc-900">Gold + Emerald</option>
            </select>
          </div>

          {/* Theme Mode */}
          <button 
            onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 transition"
            title="Toggle Light/Dark Theme"
          >
            {themeMode === 'dark' ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          </button>

          {/* Frame Toggle */}
          <button 
            onClick={() => setAndroidFrameMode(!androidFrameMode)}
            className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-200 transition"
            title="Toggle Android Device Frame"
          >
            {androidFrameMode ? <Monitor className="w-4 h-4 text-emerald-400" /> : <Smartphone className="w-4 h-4 text-emerald-400" />}
            <span className="hidden sm:inline">{androidFrameMode ? 'Full Web' : 'Android Frame'}</span>
          </button>

          {/* Quick Unit Tests & Admin */}
          <button 
            onClick={() => setActiveScreen('unit_tests')}
            className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Unit Tests</span>
          </button>
        </div>
      </header>

      {/* Main Container: Either Android Device Frame or Full Screen */}
      {androidFrameMode ? (
        <div className={`relative transition-all duration-500 shadow-2xl rounded-[48px] overflow-hidden border-[8px] border-zinc-800 bg-black ${deviceRotated ? 'w-[900px] h-[520px]' : 'w-full max-w-[420px] h-[860px]'}`}>
          
          {/* Android Status Bar */}
          <div className="absolute top-0 left-0 right-0 h-8 bg-zinc-950/80 backdrop-blur-md z-50 px-5 flex items-center justify-between text-zinc-300 text-xs">
            <span className="font-medium">{currentTime}</span>
            <div className="w-24 h-4 bg-zinc-900 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-1.5 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-zinc-950 border border-zinc-800"></div>
            </div>
            <div className="flex items-center gap-2">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          </div>

          {/* Device Screen Content */}
          <div className={`w-full h-full pt-8 pb-6 overflow-y-auto relative ${getPaletteBg()}`}>
            {children}
          </div>

          {/* Android Gesture Navigation Pill */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-zinc-500/50 rounded-full z-50 pointer-events-none"></div>
        </div>
      ) : (
        <div className={`w-full max-w-5xl h-[88vh] rounded-2xl shadow-2xl overflow-y-auto border border-zinc-700 ${getPaletteBg()}`}>
          {children}
        </div>
      )}

      {/* Footer info */}
      <footer className="mt-2 text-center text-xs text-zinc-500">
        Momi • Kotlin Jetpack Compose & Supabase Architecture • Powered by Google Gemini AI
      </footer>
    </div>
  );
};
