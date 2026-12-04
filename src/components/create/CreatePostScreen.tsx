import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Image, Video, Sparkles, MapPin, Hash, Tag, Music, Check } from 'lucide-react';

export const CreatePostScreen: React.FC = () => {
  const { createPost, communities, showNotice } = useMomi();
  const [postType, setPostType] = useState<'post' | 'clip' | 'story'>('post');
  const [caption, setCaption] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Cinematic Gold');
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [musicTrack, setMusicTrack] = useState('Atif Aslam - Lo-Fi Chill');
  const [mediaUrl, setMediaUrl] = useState('https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=1000&q=80');

  const sampleImages = [
    'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  ];

  const filters = ['Natural', 'Cinematic Gold', 'Cyber Neon', 'Vogue Soft', 'Vintage 90s', 'Moody Dark'];

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) {
      showNotice('Please enter a caption for your post.', 'error');
      return;
    }
    
    // Extract hashtags
    const hashtags = caption.match(/#[a-zA-Z0-9_]+/g) || ['#MomiApp'];
    const mentions = caption.match(/@[a-zA-Z0-9_]+/g) || [];

    createPost({
      type: postType === 'story' ? 'story' : postType === 'clip' ? 'clip' : 'post',
      mediaUrls: [mediaUrl],
      mediaType: postType === 'clip' ? 'video' : 'image',
      caption,
      hashtags,
      mentions,
      communityName: selectedCommunity || undefined,
      filterBadge: selectedFilter,
      musicTrack,
      chapters: [
        { timestamp: '00:00', title: 'Start' },
        { timestamp: '00:30', title: 'Highlight' }
      ]
    });
  };

  return (
    <div className="w-full p-4 pb-20">
      <h2 className="text-lg font-bold text-zinc-100 mb-4">Create New Content</h2>

      {/* Type Selector */}
      <div className="flex items-center gap-2 mb-4">
        {(['post', 'clip', 'story'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setPostType(t)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
              postType === t 
                ? 'bg-emerald-600 text-white shadow-lg' 
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            {t === 'post' ? 'Feed Post' : t === 'clip' ? 'Clip / Reel' : '24h Story'}
          </button>
        ))}
      </div>

      <form onSubmit={handlePublish} className="space-y-4">
        {/* Media Preview & Selector */}
        <div>
          <label className="text-xs font-medium text-zinc-300 block mb-2">Select Media Asset</label>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {sampleImages.map((img, i) => (
              <div 
                key={i} 
                onClick={() => setMediaUrl(img)}
                className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition ${mediaUrl === img ? 'border-emerald-500 scale-105' : 'border-transparent opacity-60'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-zinc-800">
            <img src={mediaUrl} alt="" className="w-full h-full object-cover opacity-90" />
            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-emerald-400 font-medium">
              ✨ {selectedFilter}
            </div>
          </div>
        </div>

        {/* Caption */}
        <div>
          <label className="text-xs font-medium text-zinc-300 block mb-1">Caption & Tags (#hashtags @mentions)</label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={3}
            placeholder="Write a captivating caption with #hashtags and @mentions..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 resize-none"
          ></textarea>
        </div>

        {/* Color Filters */}
        <div>
          <label className="text-xs font-medium text-zinc-300 block mb-1">Color Grade Filter</label>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                  selectedFilter === f 
                    ? 'bg-emerald-500 text-zinc-950 font-bold' 
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Community / Page Post Target */}
        <div>
          <label className="text-xs font-medium text-zinc-300 block mb-1">Publish to Page or Group Community</label>
          <select
            value={selectedCommunity}
            onChange={(e) => setSelectedCommunity(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="">Personal Feed Only</option>
            {communities.map((c) => (
              <option key={c.id} value={c.name}>{c.name} ({c.type})</option>
            ))}
          </select>
        </div>

        {/* Publish Button */}
        <button
          type="submit"
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition"
        >
          Publish to Momi Network 🚀
        </button>
      </form>
    </div>
  );
};
