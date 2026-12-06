import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Heart, MessageCircle, Music, Bookmark, CheckCircle2 } from 'lucide-react';

export const ReelsScreen: React.FC = () => {
  const { posts, toggleLikePost, toggleSavePost } = useMomi();
  const clips = posts.filter((p) => p.type === 'clip' || p.mediaType === 'video');
  const [currentIndex, setCurrentIndex] = useState(0);

  if (clips.length === 0) {
    clips.push(...posts);
  }

  const currentClip = clips.length > 0 ? clips[currentIndex % clips.length] : null;

  if (!currentClip) {
    return (
      <div className="w-full h-[80vh] bg-zinc-950 flex flex-col items-center justify-center text-center p-6">
        <span className="font-serif italic text-xl font-bold text-emerald-400 mb-2">MomiGram Clips</span>
        <p className="text-xs text-zinc-400">No clips published yet. Tap Create to post the first clip.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[80vh] relative bg-black flex items-center justify-center overflow-hidden">
      {/* Background Media */}
      <div className="absolute inset-0 flex items-center justify-center">
        <img src={currentClip.mediaUrls[0]} alt="" className="w-full h-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30"></div>
      </div>

      {/* Top Header */}
      <div className="absolute top-3 left-4 right-4 flex items-center justify-between z-20 text-white">
        <span className="font-serif italic text-lg font-bold">MomiGram Clips</span>
        <button
          onClick={() => setCurrentIndex((currentIndex + 1) % clips.length)}
          className="text-xs bg-white/20 backdrop-blur-md px-3 py-1 rounded-full font-semibold"
        >
          Next Clip ⬇
        </button>
      </div>

      {/* Right Sidebar Actions */}
      <div className="absolute right-3 bottom-20 flex flex-col items-center gap-5 z-20 text-white">
        <button
          onClick={() => toggleLikePost(currentClip.id)}
          className="flex flex-col items-center gap-1"
        >
          <div className="p-3 bg-black/40 backdrop-blur-md rounded-full">
            <Heart className={`w-6 h-6 ${currentClip.isLiked ? 'text-rose-500 fill-rose-500' : 'text-white'}`} />
          </div>
          <span className="text-xs font-bold">{currentClip.likesCount}</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <div className="p-3 bg-black/40 backdrop-blur-md rounded-full">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <span className="text-xs font-bold">{currentClip.commentsCount}</span>
        </button>

        <button
          onClick={() => toggleSavePost(currentClip.id)}
          className="flex flex-col items-center gap-1"
        >
          <div className="p-3 bg-black/40 backdrop-blur-md rounded-full">
            <Bookmark className={`w-6 h-6 ${currentClip.isSaved ? 'text-amber-400 fill-amber-400' : 'text-white'}`} />
          </div>
        </button>
      </div>

      {/* Bottom Info */}
      <div className="absolute bottom-6 left-4 right-16 z-20 text-white">
        <div className="flex items-center gap-2 mb-2">
          <img src={currentClip.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover border border-emerald-400" />
          <span className="font-bold text-sm">{currentClip.userName}</span>
          {currentClip.verified && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <button className="ml-2 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full">
            Follow
          </button>
        </div>
        <p className="text-xs text-zinc-200 mb-2">{currentClip.caption}</p>
        <div className="flex items-center gap-2 text-xs text-amber-300">
          <Music className="w-3.5 h-3.5 animate-spin" />
          <span>{currentClip.musicTrack || 'Original MomiGram Audio'}</span>
        </div>
      </div>
    </div>
  );
};
