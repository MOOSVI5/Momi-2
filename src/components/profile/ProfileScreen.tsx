import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { ShieldCheck, Wallet, ShoppingBag, LogIn, LogOut, Pencil, Check, Cloud, CloudOff } from 'lucide-react';

export const ProfileScreen: React.FC = () => {
  const {
    currentUser,
    setActiveScreen,
    posts,
    isAuthenticated,
    authEmail,
    supabaseStatus,
    openAuthModal,
    signOut,
    updateProfile,
  } = useMomi();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser.name);
  const [editHandle, setEditHandle] = useState(currentUser.handle.replace(/^@+/, ''));
  const [editBio, setEditBio] = useState(currentUser.bio);
  const [saving, setSaving] = useState(false);

  const myPosts = posts.filter((p) => p.userId === currentUser.id);
  const isCloudGuest = supabaseStatus === 'ready' && !isAuthenticated;

  const startEditing = () => {
    setEditName(currentUser.name);
    setEditHandle(currentUser.handle.replace(/^@+/, ''));
    setEditBio(currentUser.bio);
    setIsEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ok = await updateProfile({
        name: editName,
        handle: editHandle,
        bio: editBio,
      });
      if (ok) {
        setIsEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full p-4 pb-20">
      {/* Cloud Sync Status Strip */}
      <div className="mb-3 px-3.5 py-2 rounded-2xl bg-zinc-900/90 border border-zinc-800 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2 text-zinc-300">
          {supabaseStatus === 'ready' ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAuthenticated ? `Cloud Synced (${authEmail || currentUser.handle})` : 'Cloud Ready • Guest Mode'}</span>
            </>
          ) : (
            <>
              <CloudOff className="w-3.5 h-3.5 text-amber-400" />
              <span>Local Preview Mode (Add Supabase secrets for live cloud sync)</span>
            </>
          )}
        </div>
        {supabaseStatus === 'ready' && (
          isAuthenticated ? (
            <button
              type="button"
              onClick={() => signOut()}
              className="px-2.5 py-1 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold flex items-center gap-1 transition"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1 transition"
            >
              <LogIn className="w-3 h-3" /> Sign In
            </button>
          )
        )}
      </div>

      {/* Profile Header Card */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 mb-4 shadow-xl flex flex-col items-center text-center relative">
        {currentUser.role === 'ADMIN' && (
          <button
            type="button"
            onClick={() => setActiveScreen('admin')}
            className="absolute top-4 right-4 px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-xl text-[10px] font-bold flex items-center gap-1 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Console
          </button>
        )}

        {!isCloudGuest && !isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="absolute top-4 left-4 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-[10px] font-bold flex items-center gap-1 transition"
          >
            <Pencil className="w-3 h-3" /> Edit
          </button>
        )}

        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500 shadow-xl mb-3"
        />

        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="w-full space-y-2.5 text-left mt-1">
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Display Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={80}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Username</label>
              <input
                type="text"
                value={editHandle}
                onChange={(e) => setEditHandle(e.target.value)}
                maxLength={42}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Bio</label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                maxLength={300}
                rows={2}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex items-center gap-1.5 mb-1">
              <h2 className="font-bold text-base text-zinc-100">{currentUser.name}</h2>
              {currentUser.verified && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
            </div>
            <span className="text-xs text-zinc-400 mb-2">{currentUser.handle}</span>
            <p className="text-xs text-zinc-300 max-w-xs mb-4">{currentUser.bio}</p>
          </>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 w-full bg-zinc-950/60 p-3 rounded-2xl border border-zinc-800 mb-4 text-center">
          <div>
            <span className="text-xs font-bold text-zinc-100 block">{myPosts.length}</span>
            <span className="text-[10px] text-zinc-400">Posts</span>
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-100 block">
              {currentUser.followersCount >= 1000
                ? `${(currentUser.followersCount / 1000).toFixed(1)}K`
                : currentUser.followersCount}
            </span>
            <span className="text-[10px] text-zinc-400">Followers</span>
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-100 block">{currentUser.followingCount}</span>
            <span className="text-[10px] text-zinc-400">Following</span>
          </div>
        </div>

        {/* Action Buttons */}
        {isCloudGuest ? (
          <button
            type="button"
            onClick={openAuthModal}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" /> Sign In or Create Momi Core Account
          </button>
        ) : (
          <div className="flex items-center gap-2 w-full">
            <button
              type="button"
              onClick={() => setActiveScreen('wallet')}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5"
            >
              <Wallet className="w-4 h-4" /> Wallet ({currentUser.walletBalance.toLocaleString()})
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('marketplace')}
              className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" /> Marketplace
            </button>
          </div>
        )}
      </div>

      {/* My Posts Grid */}
      <div>
        <h3 className="text-xs font-bold text-zinc-300 mb-2.5">Your Published Posts & Clips</h3>
        {myPosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {myPosts.map((post) => (
              <div key={post.id} className="aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 relative">
                <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 text-center text-xs text-zinc-400">
            No posts published yet. Tap Create to share your first post on Momi Core.
          </div>
        )}
      </div>
    </div>
  );
};
