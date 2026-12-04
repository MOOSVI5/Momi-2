import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Sparkles, Send, Bot, Copy, Check } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export const MomiAiAssistantBottomSheet: React.FC = () => {
  const { setActiveScreen } = useMomi();
  const [topic, setTopic] = useState('');
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateWithGemini = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY || '';
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        // Fallback intelligent generator if no API key is injected
        setTimeout(() => {
          setGeneratedCaption(`🚀 Exploring the ultimate vibes of ${topic}! Absolutely loving this journey on Momi. Join the arcade tournament and check out my latest drop! ✨\n\n#${topic.replace(/\s+/g, '')} #MomiCreator #PakistanTravel #Viral`);
          setLoading(false);
        }, 800);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate an engaging viral social media caption with trending hashtags and emojis for a creator post about: ${topic}`,
      });
      setGeneratedCaption(response.text || 'Generated caption error.');
    } catch (err) {
      setGeneratedCaption(`🔥 Epic content drop featuring ${topic}! Join the Momi community today. #MomiApp #Trending`);
    } finally {
      setLoading(false);
    }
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
            <h2 className="text-base font-bold text-zinc-100">Momi AI Assistant</h2>
            <p className="text-[11px] text-zinc-400">Creator Caption & Content Assistant</p>
          </div>
        </div>
        <button onClick={() => setActiveScreen('home')} className="text-zinc-400 hover:text-white px-2.5 py-1 bg-zinc-900 rounded-full text-xs">
          ✕ Close
        </button>
      </div>

      <form onSubmit={generateWithGemini} className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-3xl space-y-4 shadow-xl mb-4">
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
