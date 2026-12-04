import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { ShieldCheck, Check, Trash2, Megaphone, Database, Terminal, DollarSign } from 'lucide-react';

export const AdminConsole: React.FC = () => {
  const { 
    reports, resolveReport, transactions, approvePkrTransaction, 
    adMobEnabled, setAdMobEnabled, startIoEnabled, setStartIoEnabled, 
    setActiveScreen, supabaseStatus, authEmail, refreshCloudData, initError
  } = useMomi();
  const [activeTab, setActiveTab] = useState<'reports' | 'pkr' | 'ads' | 'db'>('reports');

  return (
    <div className="w-full p-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h2 className="text-lg font-bold text-zinc-100">Momi Core Owner & Admin Console</h2>
        </div>
        <button onClick={() => setActiveScreen('home')} className="text-zinc-400 hover:text-white px-3 py-1 bg-zinc-900 rounded-full text-xs">
          ✕ Exit
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 mb-4 overflow-x-auto no-scrollbar">
        {(['reports', 'pkr', 'ads', 'db'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
              activeTab === tab 
                ? 'bg-emerald-600 text-white shadow' 
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            {tab === 'reports' ? 'Moderation' : tab === 'pkr' ? 'PKR Approvals' : tab === 'ads' ? 'Placements' : 'Supabase Inspector'}
          </button>
        ))}
      </div>

      {/* Moderation Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-300 mb-2">Content Moderation Queue ({reports.length})</h3>
          {reports.map((rep) => (
            <div key={rep.id} className="bg-zinc-900/90 border border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full font-bold uppercase">{rep.reason}</span>
                <p className="text-zinc-200 mt-1">{rep.notes}</p>
                <span className="text-[10px] text-zinc-500">{rep.createdAt} • Status: {rep.status}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => resolveReport(rep.id, 'remove')}
                  className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-xl"
                >
                  Remove
                </button>
                <button 
                  onClick={() => resolveReport(rep.id, 'dismiss')}
                  className="px-3 py-1.5 bg-zinc-800 text-zinc-300 font-bold rounded-xl"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
          {reports.length === 0 && <p className="text-zinc-500 text-xs text-center py-8">No pending reports.</p>}
        </div>
      )}

      {/* PKR Approvals */}
      {activeTab === 'pkr' && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-300 mb-2">Pending PKR Transfer Requests</h3>
          {transactions.filter(t => t.status === 'pending').map((tx) => (
            <div key={tx.id} className="bg-zinc-900/90 border border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <h4 className="font-bold text-zinc-100 uppercase">{tx.type} • TID: {tx.tid}</h4>
                <p className="text-emerald-400 font-bold">Amount: ₨ {tx.amountPkr} → Credits: {tx.amountCredits}</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => approvePkrTransaction(tx.id, true)}
                  className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-xl flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
                <button 
                  onClick={() => approvePkrTransaction(tx.id, false)}
                  className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-xl"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sponsored Placements */}
      {activeTab === 'ads' && (
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-4 text-xs">
          <h3 className="font-bold text-zinc-300">Monetization & Sponsored Placements</h3>
          
          <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-xl">
            <div>
              <span className="font-bold text-zinc-100 block">In-Feed Sponsored Banners</span>
              <span className="text-[10px] text-zinc-400">Display promoted creator cards interleaved in feed</span>
            </div>
            <button 
              onClick={() => setAdMobEnabled(!adMobEnabled)}
              className={`px-3 py-1 rounded-xl font-bold ${adMobEnabled ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}
            >
              {adMobEnabled ? 'Enabled ✓' : 'Disabled'}
            </button>
          </div>

          <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-xl">
            <div>
              <span className="font-bold text-zinc-100 block">Partner Promo Cards</span>
              <span className="text-[10px] text-zinc-400">Secondary creator promotion slot</span>
            </div>
            <button 
              onClick={() => setStartIoEnabled(!startIoEnabled)}
              className={`px-3 py-1 rounded-xl font-bold ${startIoEnabled ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}
            >
              {startIoEnabled ? 'Enabled ✓' : 'Disabled'}
            </button>
          </div>
        </div>
      )}

      {/* Supabase DB Inspector */}
      {activeTab === 'db' && (
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl text-xs space-y-3 font-mono">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
            <span className="font-bold text-emerald-400">Supabase PostgreSQL Status</span>
            <span className={supabaseStatus === 'ready' ? 'text-emerald-400' : 'text-amber-400'}>
              {supabaseStatus === 'ready' ? 'Connected' : supabaseStatus === 'fallback' ? 'Local Fallback (No Keys)' : 'Error'}
            </span>
          </div>
          <p className="text-zinc-300">
            Auth Session: {authEmail || 'Not signed in'}
          </p>
          {initError && <p className="text-rose-400">Init Error: {initError}</p>}
          <p className="text-zinc-300">Tables: profiles, posts, comments, stories, user_interactions, notifications, threads, chat_messages, live_streams, wallets, credit_transactions, market_products, market_orders, content_reports, pages, groups, app_config.</p>
          <div className="bg-zinc-950 p-3 rounded-xl text-[11px] text-zinc-400 space-y-1">
            <p>• Row Level Security (RLS): Enforced server-side</p>
            <p>• Realtime WebSocket Channel: momi-core-realtime</p>
            <p>• Auth Mode: Email/Password + Google OAuth</p>
          </div>
          {supabaseStatus === 'ready' && (
            <button
              type="button"
              onClick={() => refreshCloudData()}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs transition"
            >
              Sync Cloud Data Now
            </button>
          )}
        </div>
      )}
    </div>
  );
};
