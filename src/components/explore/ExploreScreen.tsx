import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Search, TrendingUp, Sparkles, User, Hash } from 'lucide-react';

export const ExploreScreen: React.FC = () => {
  const { posts } = useMomi();
  const [searchTerm, setSearchTerm] = useState('');

  const trendingTags = ['#TravelPakistan', '#8BallPool', '#Fashion', '#MomiGaming', '#HunzaValley', '#TechLahore'];
  const creatorSuggestions = [
    { name: 'Ayesha Khan', handle: '@ayesha_travels', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80', followers: '142K' },
    { name: 'Bilal Ahmed', handle: '@bilal_8ball', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', followers: '89K' },
    { name: 'Zara Siddiqui', handle: '@zara_couture', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', followers: '210K' },
  ];

  const filteredPosts = posts.filter(p => 
    p.caption.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.hashtags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="w-full p-4 pb-20">
      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
        <input 
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search posts, #hashtags, creators, or products..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Trending Hashtags */}
      <div className="mb-6">
        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-2.5">
          <TrendingUp className="w-4 h-4" />
          <span>Trending on MomiGram</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {trendingTags.map((tag, i) => (
            <button 
              key={i}
              onClick={() => setSearchTerm(tag)}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs text-zinc-300 flex items-center gap-1 transition"
            >
              <Hash className="w-3 h-3 text-emerald-400" />
              <span>{tag.replace('#', '')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Suggested Creators */}
      <div className="mb-6">
        <h3 className="text-xs font-bold text-zinc-300 mb-2.5">Suggested Creators to Follow</h3>
        <div className="grid grid-cols-3 gap-3">
          {creatorSuggestions.map((creator, i) => (
            <div key={i} className="bg-zinc-900/80 border border-zinc-800 p-3 rounded-2xl flex flex-col items-center text-center">
              <img src={creator.avatar} alt="" className="w-12 h-12 rounded-full object-cover mb-2 border border-emerald-500" />
              <h4 className="font-bold text-xs text-zinc-100 truncate w-full">{creator.name}</h4>
              <span className="text-[10px] text-zinc-400 mb-2">{creator.followers} followers</span>
              <button className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-semibold transition">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Explore Grid */}
      <div>
        <h3 className="text-xs font-bold text-zinc-300 mb-2.5">Explore Feed Results</h3>
        <div className="grid grid-cols-2 gap-2">
          {filteredPosts.map((post) => (
            <div key={post.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 group">
              <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2.5">
                <span className="text-white text-xs font-semibold truncate">{post.userName}</span>
                <p className="text-[10px] text-zinc-300 line-clamp-1">{post.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
