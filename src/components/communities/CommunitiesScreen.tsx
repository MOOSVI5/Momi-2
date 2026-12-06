import React from 'react';
import { useMomi } from '../../context/MomiContext';
import { Users, Plus, CheckCircle2, Sparkles } from 'lucide-react';

export const CommunitiesScreen: React.FC = () => {
  const { communities, joinCommunity } = useMomi();

  return (
    <div className="w-full p-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full font-bold">MomiGram Communities</span>
          <h2 className="text-lg font-bold text-zinc-100 mt-1">Pages & Groups</h2>
        </div>
      </div>

      <div className="space-y-4">
        {communities.map((comm) => (
          <div key={comm.id} className="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg">
            <div className="h-24 w-full relative">
              <img src={comm.banner} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent"></div>
            </div>

            <div className="p-4 relative -mt-8">
              <div className="flex items-end justify-between mb-3">
                <img src={comm.avatar} alt="" className="w-14 h-14 rounded-2xl object-cover border-2 border-zinc-950 shadow-xl" />
                <button
                  onClick={() => joinCommunity(comm.id)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition shadow ${
                    comm.isJoined 
                      ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' 
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {comm.isJoined ? 'Joined ✓' : 'Join Community'}
                </button>
              </div>

              <div className="flex items-center gap-1.5 mb-1">
                <h3 className="font-bold text-sm text-zinc-100">{comm.name}</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.2 rounded-full uppercase">{comm.type}</span>
              </div>
              <p className="text-xs text-zinc-400 mb-3">{comm.description}</p>
              
              <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-zinc-800">
                <span>{comm.membersCount.toLocaleString()} members</span>
                <span className="text-emerald-400 font-medium">Category: {comm.category}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
