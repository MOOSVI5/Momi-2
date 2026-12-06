import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Sparkles, Copy, Check } from 'lucide-react';

export const MomiAiAssistantBottomSheet: React.FC = () => {
  const { setActiveScreen } = useMomi();
  const [topic, setTopic] = useState('');
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateCaption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);

    const cleanTag = topic
      .trim()
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('');

    setTimeout(() => {
      setGeneratedCaption(
        `Exploring the ultimate vibes of ${topic.trim()}! Loving this moment on MomiGram — join the community and check out the latest drop.\n\n#${cleanTag || 'MomiGramDrop'} #MomiGram #Trending #Community`
      );
      setLoading(false);
    }, 350);
  };

  const copyToClipboard = () => {
    navigator.clipboard?.writeText(generatedCaption).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="w-full p-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-100">MomiGram AI Assistant</h2>
            <p className="text-[11px] text-zinc-400">Creator Caption & Content Assistant</p>
          </div>
        </div>
        <button onClick={() => setActiveScreen('home')} className="text-zinc-400 hover:text-white px-2.5 py-1 bg-zinc-900 rounded-full text-xs">
          ✕ Close
        </button>
      </div>

      <form onSubmit={generateCaption} className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-3xl space-y-4 shadow-xl mb-4">
        <div>
          <label className="text-xs text-zinc-300 block mb-1">What is your post about?</label>
          <input 
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Northern valley trip, 8-ball pool victory, festive fashion..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center justify-center gap-2"
        >
          {loading ? <span className="animate-spin">✨ Generating...</span> : <><Sparkles className="w-4 h-4" /> Generate Viral Caption & Hooks</>}
        </button>
      </form>

      {generatedCaption && (
        <div className="bg-zinc-900 border border-emerald-500/40 p-4 rounded-3xl relative shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400">Generated Result:</span>
            <button 
              onClick={copyToClipboard}
              className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-xl flex items-center gap-1 transition"
            >
              {copied ? <><Check className="w-3.5 h-3.5 text-emerald-400" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
            </button>
          </div>
          <p className="text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">{generatedCaption}</p>
        </div>
      )}
    </div>
  );
};
