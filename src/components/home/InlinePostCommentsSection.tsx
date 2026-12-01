import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { MessageSquare, Send, Trash2, Heart } from 'lucide-react';

export const InlinePostCommentsSection: React.FC<{ postId: string; commentsCount: number }> = ({ postId, commentsCount }) => {
  const { commentsMap, addComment, deleteComment, currentUser } = useMomi();
  const [expanded, setExpanded] = useState(false);
  const [commentText, setCommentText] = useState('');

  const postComments = commentsMap[postId] || [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(postId, commentText);
    setCommentText('');
  };

  return (
    <div className="mt-2 pt-2 border-t border-zinc-800/40 text-xs">
      {/* Toggle comment button */}
      {commentsCount > 0 && !expanded && (
        <button 
          onClick={() => setExpanded(true)}
          className="text-zinc-400 hover:text-emerald-400 transition mb-2"
        >
          View all {commentsCount} comments...
        </button>
      )}

      {commentsCount === 0 && !expanded && (
        <button 
          onClick={() => setExpanded(true)}
          className="text-zinc-500 hover:text-emerald-400 transition mb-2"
        >
          Be the first to comment...
        </button>
      )}

      {/* Expanded Comments List */}
      {expanded && (
        <div className="space-y-2 mb-3">
          <div className="flex items-center justify-between font-semibold text-zinc-300 pb-1 border-b border-zinc-800">
            <span>Comments ({commentsCount})</span>
            <button onClick={() => setExpanded(false)} className="text-emerald-400 hover:underline">Hide</button>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
            {postComments.map((c) => (
              <div key={c.id} className="flex items-start gap-2 bg-zinc-900/60 p-2 rounded-xl">
                <img src={c.userAvatar} alt={c.userName} className="w-6 h-6 rounded-full object-cover mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-200">{c.userName}</span>
                    <span className="text-[10px] text-zinc-500">{c.createdAt}</span>
                  </div>
                  <p className="text-zinc-300 mt-0.5">{c.text}</p>
                </div>
                {c.userId === currentUser.id && (
                  <button 
                    onClick={() => deleteComment(postId, c.id)}
                    className="text-zinc-500 hover:text-rose-400 p-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
            {postComments.length === 0 && (
              <p className="text-zinc-500 text-center py-2">No comments yet. Start the conversation!</p>
            )}
          </div>
        </div>
      )}

      {/* Quick Add Comment Form */}
      <form onSubmit={handleSend} className="flex items-center gap-2">
        <input 
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Add a comment or @mention..."
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
        />
        <button 
          type="submit"
          className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full transition"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
