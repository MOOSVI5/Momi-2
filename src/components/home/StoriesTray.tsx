import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Plus, Radio, Play } from 'lucide-react';
import { Story, LiveStream } from '../../types/momi';

export const StoriesTray: React.FC = () => {
  const { stories, liveStreams, currentUser, setActiveScreen } = useMomi();
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [selectedLive, setSelectedLive] = useState<LiveStream | null>(null);

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-3 px-3 flex items-center gap-3 border-b border-zinc-800/50 bg-zinc-950/40">
      
      {/* Your Story tile */}
      <div 
        onClick={() => setActiveScreen('create')}
        className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
      >
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-emerald-500/80 p-0.5 relative flex items-center justify-center bg-zinc-900">
          <img src={currentUser.avatar} alt="You" className="w-full h-full rounded-full object-cover opacity-60" />
          <div className="absolute bottom-0 right-0 w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg">
            <Plus className="w-4 h-4" />
          </div>
        </div>
        <span className="text-[11px] text-zinc-300 font-medium truncate w-16 text-center">Your Story</span>
      </div>

      {/* Go Live Launcher Tile */}
      <div 
        onClick={() => setActiveScreen('games')} // or go live screen
        className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
      >
        <div className="w-16 h-16 rounded-full border-2 border-rose-500 p-0.5 relative flex items-center justify-center bg-gradient-to-tr from-rose-600 to-amber-500">
          <div className="w-full h-full rounded-full bg-zinc-950 flex flex-col items-center justify-center text-rose-400">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <span className="absolute -bottom-1 px-1.5 py-0.2 bg-rose-600 text-white text-[9px] font-bold rounded-full uppercase">Live</span>
        </div>
        <span className="text-[11px] text-zinc-300 font-medium truncate w-16 text-center">Go Live</span>
      </div>

      {/* Active Live Broadcasts */}
      {liveStreams.map((live) => (
        <div 
          key={live.id}
          onClick={() => setSelectedLive(live)}
          className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
        >
          <div className="w-16 h-16 rounded-full border-2 border-rose-500 p-0.5 relative">
            <img src={live.hostAvatar} alt={live.hostName} className="w-full h-full rounded-full object-cover" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.2 bg-rose-600 text-white text-[8px] font-bold rounded-full uppercase tracking-widest animate-pulse">
              LIVE
            </span>
          </div>
          <span className="text-[11px] text-zinc-300 font-medium truncate w-16 text-center">{live.hostName}</span>
        </div>
      ))}

      {/* Friend Stories */}
      {stories.map((story) => (
        <div 
          key={story.id}
          onClick={() => setSelectedStory(story)}
          className="flex flex-col items-center gap-1 cursor-pointer shrink-0"
        >
          <div className={`w-16 h-16 rounded-full p-0.5 ${story.viewed ? 'border-2 border-zinc-700' : 'border-2 border-emerald-500 bg-gradient-to-tr from-emerald-500 to-teal-400'}`}>
            <img src={story.userAvatar} alt={story.userName} className="w-full h-full rounded-full object-cover" />
          </div>
          <span className="text-[11px] text-zinc-300 font-medium truncate w-16 text-center">{story.userName}</span>
        </div>
      ))}

      {/* Story Viewer Modal */}
      {selectedStory && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-sm h-[70vh] bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 flex flex-col">
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <img src={selectedStory.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                <span className="text-white font-semibold text-sm">{selectedStory.userName}</span>
                <span className="text-zinc-400 text-xs">{selectedStory.createdAt}</span>
              </div>
              <button onClick={() => setSelectedStory(null)} className="text-white text-lg px-2 bg-black/50 rounded-full">✕</button>
            </div>
            <div className="flex-1 relative flex items-center justify-center bg-zinc-950">
              <img src={selectedStory.mediaUrl} alt="" className="w-full h-full object-cover" />
              {selectedStory.caption && (
                <div className="absolute bottom-6 left-4 right-4 bg-black/60 backdrop-blur-md p-3 rounded-2xl text-white text-sm">
                  {selectedStory.caption}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Stream Viewer Modal */}
      {selectedLive && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-md h-[80vh] bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 flex flex-col">
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-2xl">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></span>
                <span className="text-white font-bold text-xs">LIVE • {selectedLive.viewerCount.toLocaleString()} viewers</span>
              </div>
              <button onClick={() => setSelectedLive(null)} className="text-white font-bold px-2 py-0.5 bg-zinc-800 rounded-full">✕</button>
            </div>
            
            <div className="flex-1 relative flex items-center justify-center bg-zinc-950">
              <img src={selectedLive.thumbnailUrl} alt="" className="w-full h-full object-cover opacity-80" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <h3 className="text-xl font-bold text-white mb-2">{selectedLive.title}</h3>
                <p className="text-zinc-300 text-sm mb-4">Hosted by {selectedLive.hostName}</p>
                <div className="bg-emerald-600/90 text-white px-4 py-2 rounded-xl font-semibold text-sm flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  <span>Interactive Stream Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
