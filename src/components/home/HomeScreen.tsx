import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { StoriesTray } from './StoriesTray';
import { PostCard } from './PostCard';
import { Sparkles, Megaphone, Flame, UserPlus } from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const { posts, adMobEnabled } = useMomi();
  const [feedFilter, setFeedFilter] = useState<'For You' | 'Following' | 'Saved'>('For You');

  const filteredPosts = posts.filter(p => {
    if (feedFilter === 'Saved') return p.isSaved;
    return true;
  });

  return (
    <div className="w-full pb-16">
      
      {/* Stories & Live Tray */}
      <StoriesTray />

      {/* Feed Filter Tabs */}
      <div className="px-4 py-2.5 flex items-center justify-between border-b border-zinc-800/40 bg-zinc-950/20">
        <div className="flex items-center gap-2">
          {(['For You', 'Following', 'Saved'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFeedFilter(tab)}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition ${
                feedFilter === tab 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 text-xs text-amber-400 font-medium">
          <Flame className="w-3.5 h-3.5 fill-amber-400" />
          <span>Trending</span>
        </div>
      </div>

      {/* Dismissible Announcement Banner */}
      <div className="mx-3 mt-3 bg-gradient-to-r from-emerald-900/40 via-teal-900/30 to-emerald-950/50 border border-emerald-500/30 p-3 rounded-2xl flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2.5">
          <Megaphone className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-white">MomiGram Arcade Tournament #12 Live!</h4>
            <p className="text-[11px] text-zinc-300">Play Ludo & 8-Ball Pool for 50,000 PKR prize pool.</p>
          </div>
        </div>
      </div>

      {/* Post Feed */}
      <div className="p-3">
        {filteredPosts.map((post, idx) => (
          <React.Fragment key={post.id}>
            <PostCard post={post} />

            {/* Interleaved Native Ad / Banner after 1st post */}
            {idx === 0 && adMobEnabled && (
              <div className="my-4 p-3 bg-zinc-900/80 border border-amber-500/30 rounded-2xl flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
                    Ad
                  </div>
                  <div>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-semibold">Sponsored</span>
                    <h5 className="text-xs font-bold text-zinc-100 mt-0.5">MomiGram Pro Creator Gear & Audio Drops</h5>
                  </div>
                </div>
                <button className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-xl shadow">
                  Install
                </button>
              </div>
            )}
          </React.Fragment>
        ))}

        {filteredPosts.length === 0 && (
          <div className="text-center py-16 text-zinc-500">
            <p className="text-sm">No posts found in this feed.</p>
          </div>
        )}
      </div>

    </div>
  );
};
