import React, { useState } from 'react';
import { Lock, Mail, User, X, LogIn, UserPlus } from 'lucide-react';
import { useMomi } from '../../context/MomiContext';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    supabaseStatus,
  } = useMomi();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formInfo, setFormInfo] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const res = await signInWithEmail(trimmedEmail, password);
        if (!res.ok) {
          setFormError(res.error || 'Sign in failed.');
        } else {
          closeAuthModal();
        }
      } else {
        if (!displayName.trim()) {
          setFormError('Please enter your display name.');
          setSubmitting(false);
          return;
        }
        const res = await signUpWithEmail(trimmedEmail, password, displayName.trim(), username.trim());
        if (!res.ok) {
          setFormError(res.error || 'Account creation failed.');
        } else if (res.needsEmailVerification) {
          setFormInfo('Account created! Check your email inbox to confirm your address before signing in.');
        } else {
          closeAuthModal();
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (!res.ok && res.error) {
        setFormError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <img
              src={`${import.meta.env.BASE_URL}momigram-logo.png`}
              alt="MomiGram logo"
              className="w-10 h-10 rounded-xl object-cover border border-amber-500/40 shadow-md shrink-0"
            />
            <div>
              <span className="font-serif italic font-extrabold text-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
                MomiGram
              </span>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {mode === 'signin' ? 'Sign in to sync your profile, posts & wallet' : 'Create your MomiGram creator account'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition"
            aria-label="Close sign in dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {supabaseStatus !== 'ready' && (
          <div className="mb-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">
            Supabase keys are not configured in this build yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable cloud sign-in.
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 mb-4 bg-zinc-950 p-1 rounded-2xl border border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setFormError(null);
              setFormInfo(null);
            }}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              mode === 'signin' ? 'bg-emerald-600 text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setFormError(null);
              setFormInfo(null);
            }}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              mode === 'signup' ? 'bg-emerald-600 text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Display Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ayesha Khan"
                    maxLength={80}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Username (optional)</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ayesha_creator"
                  maxLength={42}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {formError && (
            <p className="text-[11px] text-rose-300 bg-rose-950/60 border border-rose-500/30 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}
          {formInfo && (
            <p className="text-[11px] text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 rounded-xl px-3 py-2">
              {formInfo}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || supabaseStatus !== 'ready'}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-2"
          >
            {mode === 'signin' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{submitting ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>

        <div className="my-4 flex items-center gap-2">
          <div className="h-px flex-1 bg-zinc-800" />
          <span className="text-[10px] text-zinc-500 uppercase">or</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting || supabaseStatus !== 'ready'}
          className="w-full py-2.5 bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-700 text-zinc-100 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
        >
          <span>Continue with Google</span>
        </button>
      </div>
    </div>
  );
};
