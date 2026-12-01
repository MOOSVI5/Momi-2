import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { 
  BarChart3, Users, Eye, ThumbsUp, DollarSign, Video, 
  TrendingUp, Play, Sparkles, CheckCircle2, ChevronRight, Settings 
} from 'lucide-react';

export const CreatorStudioScreen: React.FC = () => {
  const { currentUser, posts } = useMomi();
  const [selectedChannel, setSelectedChannel] = useState('Momi Official Creator Hub');

  const channels = [
    { name: 'Momi Official Creator Hub', subs: '142,500', views: '1.2M', handle: '@zayn_official' },
    { name: 'Momi Vlogs & Tech', subs: '48,200', views: '450K', handle: '@zayn_vlogs' },
    { name: 'Momi Gaming Live', subs: '89,900', views: '2.1M', handle: '@zayn_gaming' },
  ];

  return (
    <div className="w-full p-4 pb-20">
      {/* Studio Header & Channel Switcher */}
      <div className="flex items-center justify-between mb-4 bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-lg">
        <div className="flex items-center gap-3">
          <img src={currentUser.avatar} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500" />
          <div>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Momi YouTube Creator Studio</span>
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="bg-zinc-950 text-white font-bold text-xs rounded-xl px-2.5 py-1 border border-zinc-800 mt-1 focus:outline-none focus:border-emerald-500"
            >
              {channels.map((c) => (
                <option key={c.name} value={c.name}>{c.name} ({c.subs} subs)</option>
              ))}
            </select>
          </div>
        </div>
        <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
          <BarChart3 className="w-5 h-5" />
        </div>
      </div>

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {/* Subscribers Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">Subscribers</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <h3 className="text-xl font-extrabold text-zinc-100">142,500</h3>
          <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +3,240 this month
          </span>
        </div>

        {/* Total Views Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">Channel Views (28d)</span>
            <Eye className="w-4 h-4 text-teal-400" />
          </div>
          <h3 className="text-xl font-extrabold text-zinc-100">1,245,800</h3>
          <span className="text-[10px] text-teal-400 font-semibold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +18.4% vs last mo
          </span>
        </div>

        {/* Likes & Engagement */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">Total Likes</span>
            <ThumbsUp className="w-4 h-4 text-rose-400" />
          </div>
          <h3 className="text-xl font-extrabold text-zinc-100">89,450</h3>
          <span className="text-[10px] text-rose-400 font-semibold mt-1 block">94% Like Ratio</span>
        </div>

        {/* Estimated Revenue */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">Est. Revenue</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <h3 className="text-xl font-extrabold text-amber-400">₨ 48,500</h3>
          <span className="text-[10px] text-amber-300 font-semibold mt-1 block">Monetized Partner</span>
        </div>
      </div>

      {/* Analytics Chart Simulation */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl mb-6 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-zinc-200">Channel Performance (Last 7 Days)</h3>
          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-semibold">Realtime Sync</span>
        </div>
        <div className="h-32 flex items-end justify-between gap-2 pt-4 px-2 bg-zinc-950 rounded-xl">
          {[40, 65, 55, 80, 95, 75, 110].map((val, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1">
              <div 
                className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all duration-500" 
                style={{ height: `${val}px` }}
              ></div>
              <span className="text-[9px] text-zinc-500">Day {idx + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Channel Videos & Content Manager */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-zinc-200">Channel Video Content ({posts.length})</h3>
          <button className="text-xs text-emerald-400 font-semibold hover:underline">Manage all</button>
        </div>

        <div className="space-y-3">
          {posts.slice(0, 4).map((post) => (
            <div key={post.id} className="bg-zinc-900/90 border border-zinc-800 p-3 rounded-2xl flex items-center gap-3">
              <div className="w-20 h-14 rounded-xl overflow-hidden bg-zinc-950 shrink-0 relative">
                <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <Play className="w-5 h-5 text-white fill-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs text-zinc-100 truncate">{post.caption}</h4>
                <div className="flex items-center gap-3 text-[10px] text-zinc-400 mt-1">
                  <span>👁️ {post.viewsCount.toLocaleString()} views</span>
                  <span>❤️ {post.likesCount} likes</span>
                  <span>💬 {post.commentsCount} comments</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
