import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Post } from '../../types/momi';
import { 
  Heart, MessageCircle, Share2, Bookmark, CheckCircle2, 
  MoreHorizontal, Volume2, Music, Sparkles, Trash2, ShieldAlert 
} from 'lucide-react';
import { InlinePostCommentsSection } from './InlinePostCommentsSection';

export const PostCard: React.FC<{ post: Post }> = ({ post }) => {
  const { toggleLikePost, toggleSavePost, deletePost, currentUser, reportContent, showNotice } = useMomi();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showOptions, setShowOptions] = useState(false);
  const [muted, setMuted] = useState(false);
  const [likedAnim, setLikedAnim] = useState(false);

  const handleDoubleTap = () => {
    if (!post.isLiked) {
      toggleLikePost(post.id);
    }
    setLikedAnim(true);
    setTimeout(() => setLikedAnim(false), 800);
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: 'Momi Post',
        text: post.caption,
        url: `https://momi.app/post/${post.id}`
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(`https://momi.app/post/${post.id}`).catch(() => {});
      showNotice(`Post deep link copied: momi://post/${post.id}`, 'info');
    }
  };

  return (
    <article className="bg-zinc-900/90 border border-zinc-800/80 rounded-2xl mb-4 overflow-hidden shadow-lg transition">
      
      {/* Post Header */}
      <div className="flex items-center justify-between p-3 pb-2">
        <div className="flex items-center gap-2.5">
          <img src={post.userAvatar} alt={post.userName} className="w-10 h-10 rounded-full object-cover border border-emerald-500/40" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm text-zinc-100">{post.userName}</span>
              {post.verified && <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />}
              {post.isBoosted && (
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Boosted
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>{post.userHandle}</span>
              <span>•</span>
              <span>{post.createdAt}</span>
              {post.communityName && (
                <>
                  <span>•</span>
                  <span className="text-emerald-400 font-medium">{post.communityName}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Options Menu Button */}
        <div className="relative">
          <button onClick={() => setShowOptions(!showOptions)} className="text-zinc-400 hover:text-white p-1">
            <MoreHorizontal className="w-5 h-5" />
          </button>
          
          {showOptions && (
            <div className="absolute right-0 top-8 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl py-1.5 z-30 w-44 text-xs">
              {post.userId === currentUser.id ? (
                <button 
                  onClick={() => { deletePost(post.id); setShowOptions(false); }}
                  className="w-full text-left px-3 py-2 text-rose-400 hover:bg-zinc-900 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Post
                </button>
              ) : (
                <button 
                  onClick={() => { reportContent(post.id, 'post', 'HARASSMENT_SPAM', 'User reported post'); setShowOptions(false); }}
                  className="w-full text-left px-3 py-2 text-amber-400 hover:bg-zinc-900 flex items-center gap-2"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Report Post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Media Content with Double Tap */}
      <div 
        className="relative w-full aspect-[4/5] bg-black overflow-hidden flex items-center justify-center cursor-pointer select-none"
        onDoubleClick={handleDoubleTap}
      >
        {post.mediaType === 'video' ? (
          <div className="w-full h-full relative flex items-center justify-center bg-zinc-950">
            <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover opacity-90" />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white shadow-xl">
                ▶
              </div>
            </div>
          </div>
        ) : (
          <img src={post.mediaUrls[currentImageIndex]} alt="" className="w-full h-full object-cover" />
        )}

        {/* Filter Badge & Music Track Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {post.filterBadge && (
            <span className="bg-black/60 backdrop-blur-md text-emerald-300 text-[10px] px-2.5 py-1 rounded-full font-medium border border-emerald-500/30">
              ✨ {post.filterBadge}
            </span>
          )}
          {post.musicTrack && (
            <span className="bg-black/60 backdrop-blur-md text-zinc-200 text-[10px] px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
              <Music className="w-3 h-3 text-amber-400 animate-spin" /> {post.musicTrack}
            </span>
          )}
        </div>

        {/* Double Tap Heart Animation */}
        {likedAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-ping">
            <Heart className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-2xl" />
          </div>
        )}

        {/* Carousel indicators if multiple images */}
        {post.mediaUrls.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/50 px-2.5 py-1 rounded-full backdrop-blur-md">
            {post.mediaUrls.map((_, i) => (
              <span 
                key={i} 
                className={`w-1.5 h-1.5 rounded-full ${i === currentImageIndex ? 'bg-emerald-400 w-3' : 'bg-white/50'}`}
              ></span>
            ))}
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="p-3 pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => toggleLikePost(post.id)}
              className="flex items-center gap-1 text-zinc-300 hover:text-rose-500 transition"
            >
              <Heart className={`w-6 h-6 ${post.isLiked ? 'text-rose-500 fill-rose-500' : ''}`} />
              <span className="text-xs font-semibold">{post.likesCount}</span>
            </button>

            <button className="flex items-center gap-1 text-zinc-300 hover:text-emerald-400 transition">
              <MessageCircle className="w-6 h-6" />
              <span className="text-xs font-semibold">{post.commentsCount}</span>
            </button>

            <button onClick={handleShare} className="text-zinc-300 hover:text-teal-400 transition">
              <Share2 className="w-6 h-6" />
            </button>
          </div>

          <button onClick={() => toggleSavePost(post.id)} className="text-zinc-300 hover:text-amber-400 transition">
            <Bookmark className={`w-6 h-6 ${post.isSaved ? 'text-amber-400 fill-amber-400' : ''}`} />
          </button>
        </div>

        {/* Caption & Hashtags */}
        <div className="text-xs text-zinc-200 leading-relaxed mb-2">
          <span className="font-semibold mr-1.5 text-zinc-100">{post.userName}</span>
          <span>{post.caption}</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {post.hashtags.map((tag, i) => (
              <span key={i} className="text-emerald-400 hover:underline cursor-pointer">{tag}</span>
            ))}
          </div>
        </div>

        {/* Video Chapters if any */}
        {post.chapters && post.chapters.length > 0 && (
          <div className="mb-3 bg-zinc-950/60 p-2 rounded-xl border border-zinc-800">
            <span className="text-[11px] font-semibold text-emerald-400 block mb-1">Video Chapters:</span>
            <div className="flex flex-wrap gap-1.5">
              {post.chapters.map((ch, idx) => (
                <span key={idx} className="bg-zinc-800 text-zinc-300 text-[10px] px-2 py-0.5 rounded-lg">
                  {ch.timestamp} • {ch.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Inline Comments Section */}
        <InlinePostCommentsSection postId={post.id} commentsCount={post.commentsCount} />
      </div>

    </article>
  );
};
