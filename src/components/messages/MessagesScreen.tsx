import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { MessageCircle, Send, Gamepad2, Image, Radio } from 'lucide-react';
import { ChatThread, ChatMessage } from '../../types/momi';

export const MessagesScreen: React.FC = () => {
  const { threads, messagesMap, sendMessage, currentUser } = useMomi();
  const [activeThreadId, setActiveThreadId] = useState<string>(threads[0]?.id || '');
  const [inputText, setInputText] = useState('');

  const currentThread = threads.find(t => t.id === activeThreadId);
  const currentMessages = messagesMap[activeThreadId] || [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(activeThreadId, inputText);
    setInputText('');
  };

  const sendGameInvite = () => {
    sendMessage(activeThreadId, 'Invited you to a high-stakes Ludo match!', 'game_invite', {
      game: 'ludo',
      roomCode: 'MOMI88',
      stakedCredits: 150
    });
  };

  return (
    <div className="w-full p-4 pb-20 flex flex-col h-[82vh]">
      <h2 className="text-lg font-bold text-zinc-100 mb-3">Direct Messages</h2>

      {/* If no active thread selected */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 overflow-hidden">
        {/* Threads List */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-2 overflow-y-auto space-y-1">
          {threads.map((thread) => (
            <div 
              key={thread.id}
              onClick={() => setActiveThreadId(thread.id)}
              className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition ${activeThreadId === thread.id ? 'bg-emerald-600/20 border border-emerald-500/40' : 'hover:bg-zinc-800/60'}`}
            >
              <div className="relative">
                <img src={thread.participant.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                {thread.participant.online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-950"></span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-zinc-100 truncate">{thread.participant.name}</h4>
                  <span className="text-[10px] text-zinc-500">{thread.updatedAt}</span>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">{thread.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Window */}
        <div className="col-span-2 bg-zinc-900/90 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
          {currentThread ? (
            <>
              {/* Chat Header */}
              <div className="p-3 bg-zinc-950/80 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src={currentThread.participant.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <h4 className="font-bold text-xs text-zinc-100">{currentThread.participant.name}</h4>
                    <span className="text-[10px] text-emerald-400">Online • Supabase Realtime</span>
                  </div>
                </div>
                <button 
                  onClick={sendGameInvite}
                  className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-bold rounded-xl flex items-center gap-1 transition"
                >
                  <Gamepad2 className="w-3.5 h-3.5" /> Invite to Ludo
                </button>
              </div>

              {/* Messages Container */}
              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                {currentMessages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] p-3 rounded-2xl text-xs ${isMe ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-zinc-800 text-zinc-200 rounded-bl-none'}`}>
                        <p>{msg.text}</p>
                        {msg.type === 'game_invite' && msg.gameInvite && (
                          <div className="mt-2 bg-black/40 p-2.5 rounded-xl border border-amber-500/40 text-center">
                            <span className="text-[10px] text-amber-300 font-bold block mb-1">🎮 LUDO STAKE MATCH</span>
                            <span className="text-xs text-white block mb-2">Room: {msg.gameInvite.roomCode} • Stake: {msg.gameInvite.stakedCredits} 🪙</span>
                            <button className="px-3 py-1 bg-amber-500 text-zinc-950 font-bold text-[10px] rounded-lg">
                              Accept Match
                            </button>
                          </div>
                        )}
                        <span className="text-[9px] opacity-75 block text-right mt-1">{msg.createdAt}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input Footer */}
              <form onSubmit={handleSend} className="p-3 bg-zinc-950/80 border-t border-zinc-800 flex items-center gap-2">
                <input 
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button 
                  type="submit"
                  className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-zinc-500 text-xs">
              Select a conversation to start messaging.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
