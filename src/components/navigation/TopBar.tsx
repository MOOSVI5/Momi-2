import React from 'react';
import { useMomi } from '../../context/MomiContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import {
  Bell, MessageCircle, Sparkles, ShoppingBag, Users, LogIn
} from 'lucide-react';

export const TopBar: React.FC = () => {
  const { setActiveScreen, notifications, threads, supabaseStatus, isAuthenticated, openAuthModal } = useMomi();

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const unreadMessages = threads.reduce((acc, t) => acc + t.unreadCount, 0);

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
      {/* Brand Logo & Smartphone Install Trigger */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => setActiveScreen('home')}>
          <img
            src={`${import.meta.env.BASE_URL}momigram-logo.png`}
            alt="MomiGram logo"
            className="w-8 h-8 rounded-xl object-cover border border-amber-500/40 shadow-md shrink-0"
          />
          <span className="font-serif italic font-extrabold text-lg sm:text-2xl whitespace-nowrap bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent tracking-wide">
            MomiGram
          </span>
        </div>
        <PWAInstallButton />
      </div>

      {/* Quick Action Icons */}
      <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
        {supabaseStatus === 'ready' && !isAuthenticated && (
          <button
            type="button"
            onClick={openAuthModal}
            className="px-2 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 mr-1 transition"
            title="Sign in to MomiGram"
          >
            <LogIn className="w-3 h-3" />
            <span>Sign In</span>
          </button>
        )}
        {/* Marketplace */}
        <button 
          onClick={() => setActiveScreen('marketplace')}
          className="p-1.5 sm:p-2 rounded-full hover:bg-zinc-800 text-zinc-300 transition relative"
          title="Marketplace"
        >
          <ShoppingBag className="w-5 h-5 text-amber-400" />
        </button>

        {/* Communities / Pages & Groups */}
        <button 
          onClick={() => setActiveScreen('communities')}
          className="p-1.5 sm:p-2 rounded-full hover:bg-zinc-800 text-zinc-300 transition"
          title="Pages & Groups"
        >
          <Users className="w-5 h-5 text-teal-400" />
        </button>

        {/* AI Assistant */}
        <button 
          onClick={() => setActiveScreen('ai_assistant')}
          className="p-1.5 sm:p-2 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition"
          title="MomiGram AI Assistant"
        >
          <Sparkles className="w-5 h-5" />
        </button>

        {/* Notifications */}
        <button 
          onClick={() => setActiveScreen('notifications')}
          className="p-1.5 sm:p-2 rounded-full hover:bg-zinc-800 text-zinc-300 transition relative"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse"></span>
          )}
        </button>

        {/* Messages */}
        <button 
          onClick={() => setActiveScreen('messages')}
          className="p-1.5 sm:p-2 rounded-full hover:bg-zinc-800 text-zinc-300 transition relative"
          title="Direct Messages"
        >
          <MessageCircle className="w-5 h-5" />
          {unreadMessages > 0 && (
            <span className="absolute -top-0.5 -right-0.5 px-1.5 py-0.2 bg-emerald-500 text-zinc-950 font-bold text-[10px] rounded-full">
              {unreadMessages}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
