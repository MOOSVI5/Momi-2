import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition"
        title="Install MomiGram on your smartphone"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <img
                  src={`${import.meta.env.BASE_URL}momigram-logo.png`}
                  alt="MomiGram icon"
                  className="w-7 h-7 rounded-lg object-cover border border-amber-500/40 shadow"
                />
                <h3 className="font-bold text-base">Install MomiGram</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-300 mb-4 leading-relaxed">
              Add MomiGram to your smartphone home screen for full-screen standalone launch and offline support:
            </p>

            {isIOS ? (
              <div className="space-y-2 text-xs text-zinc-300 mb-5 bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800">
                <p>1. Tap the <strong>Share</strong> icon in your Safari toolbar.</p>
                <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
                <p>3. Tap <strong>Add</strong> in the top-right corner.</p>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-zinc-300 mb-5 bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800">
                <p><strong>Mobile Browser (Chrome / Edge / Samsung):</strong> Tap the browser menu (⋮) and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
                <p><strong>iPhone / iPad (Safari):</strong> Tap <strong>Share</strong> then <strong>Add to Home Screen</strong>.</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="mx-3 mt-2 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-[11px] font-medium flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
      <span>Offline Mode — Cached content is available.</span>
    </div>
  );
};
