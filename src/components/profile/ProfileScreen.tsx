import React from 'react';
import { useMomi } from '../../context/MomiContext';
import { User, ShieldCheck, Wallet, ShoppingBag, Settings, Award, LogOut, Terminal } from 'lucide-react';

export const ProfileScreen: React.FC = () => {
  const { currentUser, setActiveScreen, posts } = useMomi();
  const myPosts = posts.filter(p => p.userId === currentUser.id || true);

  return (
    <div className="w-full p-4 pb-20">
      {/* Profile Header Card */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 mb-4 shadow-xl flex flex-col items-center text-center relative">
        
        {/* Admin badge / settings */}
        {currentUser.role === 'ADMIN' && (
          <button 
            onClick={() => setActiveScreen('admin')}
            className="absolute top-4 right-4 px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-xl text-[10px] font-bold flex items-center gap-1 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Console
          </button>
        )}

        <img src={currentUser.avatar} alt="" className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500 shadow-xl mb-3" />
        
        <div className="flex items-center gap-1.5 mb-1">
          <h2 className="font-bold text-base text-zinc-100">{currentUser.name}</h2>
          {currentUser.verified && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
        </div>
        <span className="text-xs text-zinc-400 mb-2">{currentUser.handle}</span>
        <p className="text-xs text-zinc-300 max-w-xs mb-4">{currentUser.bio}</p>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 w-full bg-zinc-950/60 p-3 rounded-2xl border border-zinc-800 mb-4 text-center">
          <div>
            <span className="text-xs font-bold text-zinc-100 block">{myPosts.length}</span>
            <span className="text-[10px] text-zinc-400">Posts</span>
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-100 block">{(currentUser.followersCount / 1000).toFixed(1)}K</span>
            <span className="text-[10px] text-zinc-400">Followers</span>
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-100 block">{currentUser.followingCount}</span>
            <span className="text-[10px] text-zinc-400">Following</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full">
          <button 
            onClick={() => setActiveScreen('wallet')}
            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5"
          >
            <Wallet className="w-4 h-4" /> Wallet (🪙 {currentUser.walletBalance})
          </button>
          <button 
            onClick={() => setActiveScreen('marketplace')}
            className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" /> Marketplace
          </button>
        </div>
      </div>

      {/* My Posts Grid */}
      <div>
        <h3 className="text-xs font-bold text-zinc-300 mb-2.5">Your Published Posts & Clips</h3>
        <div className="grid grid-cols-3 gap-2">
          {myPosts.map((post) => (
            <div key={post.id} className="aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 relative">
              <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
