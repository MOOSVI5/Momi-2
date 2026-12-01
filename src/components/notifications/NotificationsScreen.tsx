import React from 'react';
import { useMomi } from '../../context/MomiContext';
import { Bell, Heart, Gift, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';

export const NotificationsScreen: React.FC = () => {
  const { notifications } = useMomi();

  return (
    <div className="w-full p-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-zinc-100">Activity & Notifications</h2>
        <span className="text-xs text-emerald-400 font-semibold">{notifications.filter(n => !n.read).length} Unread</span>
      </div>

      <div className="space-y-2.5">
        {notifications.map((notif) => (
          <div key={notif.id} className={`p-3.5 rounded-2xl border flex items-start gap-3 transition ${notif.read ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-900 border-emerald-500/40 shadow-lg'}`}>
            <img src={notif.actorAvatar} alt="" className="w-10 h-10 rounded-full object-cover mt-0.5 border border-emerald-500" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-zinc-100">{notif.title}</h4>
                <span className="text-[10px] text-zinc-500">{notif.createdAt}</span>
              </div>
              <p className="text-xs text-zinc-300 mt-0.5">{notif.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
