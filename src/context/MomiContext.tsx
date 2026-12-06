import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import {
  UserProfile, Post, PostComment, Story, LiveStream, ChatThread, ChatMessage,
  NotificationItem, CommunityPageOrGroup, MarketplaceProduct, MarketOrder,
  CreditTransaction, ContentReport, ThemeMode, ColorPalette
} from '../types/momi';
import {
  CURRENT_USER, INITIAL_STORIES, INITIAL_LIVE_STREAMS, INITIAL_POSTS,
  INITIAL_COMMENTS, INITIAL_COMMUNITIES, INITIAL_MARKETPLACE_PRODUCTS,
  INITIAL_THREADS, INITIAL_MESSAGES, INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS, INITIAL_REPORTS
} from '../data/mockData';
import {
  initializeSupabase,
  readJsonStorage,
  writeJsonStorage,
  type SupabaseInitStatus,
} from '../lib/supabase';
import {
  createGuestUser,
  createOrFindThreadInSupabase,
  deleteCommentFromSupabase,
  deletePostFromSupabase,
  ensureUserProfileAndWallet,
  fetchPublicFeedSnapshot,
  fetchUserScopedSnapshot,
  insertCommentToSupabase,
  insertMarketOrderToSupabase,
  insertPkrTransferToSupabase,
  insertPostToSupabase,
  insertReportToSupabase,
  resolvePkrTransferInSupabase,
  resolveReportInSupabase,
  sendMessageToSupabase,
  toggleCommunityMembershipInSupabase,
  toggleInteractionInSupabase,
  updateAppConfigInSupabase,
  updateProfileInSupabase,
} from '../lib/momiSync';

export type ScreenTab =
  | 'home'
  | 'search'
  | 'create'
  | 'clips'
  | 'studio'
  | 'profile'
  | 'messages'
  | 'notifications'
  | 'marketplace'
  | 'communities'
  | 'wallet'
  | 'admin'
  | 'ai_assistant'
  | 'unit_tests';

export interface StatusNotice {
  message: string;
  type: 'info' | 'success' | 'error';
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailVerification?: boolean;
}

interface MomiContextType {
  isInitialized: boolean;
  supabaseStatus: SupabaseInitStatus;
  initError: string | null;
  statusNotice: StatusNotice | null;
  showNotice: (message: string, type?: 'info' | 'success' | 'error') => void;
  clearNotice: () => void;

  activeScreen: ScreenTab;
  setActiveScreen: (screen: ScreenTab) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  authEmail: string | null;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (email: string, password: string, displayName: string, username: string) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  updateProfile: (updates: { name: string; handle: string; bio: string }) => Promise<boolean>;
  refreshCloudData: () => Promise<void>;

  currentUser: UserProfile;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  colorPalette: ColorPalette;
  setColorPalette: (palette: ColorPalette) => void;

  posts: Post[];
  stories: Story[];
  liveStreams: LiveStream[];
  commentsMap: Record<string, PostComment[]>;
  communities: CommunityPageOrGroup[];
  products: MarketplaceProduct[];
  orders: MarketOrder[];
  threads: ChatThread[];
  messagesMap: Record<string, ChatMessage[]>;
  notifications: NotificationItem[];
  transactions: CreditTransaction[];
  reports: ContentReport[];

  adMobEnabled: boolean;
  setAdMobEnabled: (enabled: boolean) => void;
  startIoEnabled: boolean;
  setStartIoEnabled: (enabled: boolean) => void;

  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  deleteComment: (postId: string, commentId: string) => void;
  createPost: (post: Partial<Post>) => void;
  deletePost: (postId: string) => void;
  sendMessage: (threadId: string, text: string, type?: 'text' | 'image' | 'audio' | 'game_invite', gameInvite?: any) => void;
  startNewThread: (participant: { id: string; name: string; avatar: string }) => string;
  buyCreditsPack: (packName: string, credits: number, pricePkr: number) => void;
  submitPkrTransfer: (method: 'jazzcash' | 'easypaisa' | 'bank', tid: string, amountPkr: number, credits: number) => void;
  placeOrder: (product: MarketplaceProduct, address: string) => boolean;
  sendLiveGift: (streamId: string, giftName: string, costCredits: number) => boolean;
  reportContent: (targetId: string, targetType: ContentReport['targetType'], reason: ContentReport['reason'], notes: string) => void;
  resolveReport: (reportId: string, action: 'remove' | 'dismiss') => void;
  approvePkrTransaction: (txId: string, approve: boolean) => void;
  joinCommunity: (communityId: string) => void;
}

const PREF_THEME_KEY = 'momi_theme_mode';
const PREF_PALETTE_KEY = 'momi_color_palette';

const MomiContext = createContext<MomiContextType | undefined>(undefined);

export const MomiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseInitStatus>('initializing');
  const [initError, setInitError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<StatusNotice | null>(null);

  const clientRef = useRef<SupabaseClient | null>(null);

  const [activeScreen, setActiveScreen] = useState<ScreenTab>('home');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => CURRENT_USER);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readJsonStorage<ThemeMode>(PREF_THEME_KEY, 'dark')
  );
  const [colorPalette, setColorPalette] = useState<ColorPalette>(() =>
    readJsonStorage<ColorPalette>(PREF_PALETTE_KEY, 'emerald_maroon')
  );

  const [posts, setPosts] = useState<Post[]>(() => INITIAL_POSTS);
  const [stories, setStories] = useState<Story[]>(() => INITIAL_STORIES);
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>(() => INITIAL_LIVE_STREAMS);
  const [commentsMap, setCommentsMap] = useState<Record<string, PostComment[]>>(() => INITIAL_COMMENTS);
  const [communities, setCommunities] = useState<CommunityPageOrGroup[]>(() => INITIAL_COMMUNITIES);
  const [products, setProducts] = useState<MarketplaceProduct[]>(() => INITIAL_MARKETPLACE_PRODUCTS);
  const [orders, setOrders] = useState<MarketOrder[]>([]);
  const [threads, setThreads] = useState<ChatThread[]>(() => INITIAL_THREADS);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(() => INITIAL_MESSAGES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => INITIAL_NOTIFICATIONS);
  const [transactions, setTransactions] = useState<CreditTransaction[]>(() => INITIAL_TRANSACTIONS);
  const [reports, setReports] = useState<ContentReport[]>(() => INITIAL_REPORTS);

  const [adMobEnabled, setAdMobEnabledState] = useState<boolean>(true);
  const [startIoEnabled, setStartIoEnabledState] = useState<boolean>(true);

  const showNotice = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setStatusNotice({ message, type });
  }, []);

  const clearNotice = useCallback(() => {
    setStatusNotice(null);
  }, []);

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => {
      setStatusNotice(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    writeJsonStorage(PREF_THEME_KEY, themeMode);
  }, [themeMode]);

  useEffect(() => {
    writeJsonStorage(PREF_PALETTE_KEY, colorPalette);
  }, [colorPalette]);

  const hydrateFromSupabase = useCallback(async (client: SupabaseClient, supaUser: User | null) => {
    const publicData = await fetchPublicFeedSnapshot(client);

    if (supaUser) {
      const { profile, isAdmin } = await ensureUserProfileAndWallet(client, supaUser);
      const userData = await fetchUserScopedSnapshot(client, supaUser.id, isAdmin);

      setIsAuthenticated(true);
      setAuthEmail(supaUser.email || null);
      setCurrentUser(profile);

      setPosts(
        publicData.posts.map((p) => ({
          ...p,
          isLiked: userData.likedPostIds.has(p.id),
          isSaved: userData.savedPostIds.has(p.id),
        }))
      );
      setCommentsMap(publicData.commentsMap);
      setStories(publicData.stories);
      setLiveStreams(publicData.liveStreams);
      setProducts(publicData.products);
      setCommunities(
        publicData.communities.map((c) => ({
          ...c,
          isJoined: userData.joinedCommunityIds.has(c.id),
        }))
      );
      setAdMobEnabledState(publicData.adMobEnabled);
      setStartIoEnabledState(publicData.startIoEnabled);
      setThreads(userData.threads);
      setMessagesMap(userData.messagesMap);
      setNotifications(userData.notifications);
      setOrders(userData.orders);
      setTransactions(userData.transactions);
      setReports(userData.reports);
    } else {
      setIsAuthenticated(false);
      setAuthEmail(null);
      setCurrentUser(createGuestUser());
      setPosts(publicData.posts);
      setCommentsMap(publicData.commentsMap);
      setStories(publicData.stories);
      setLiveStreams(publicData.liveStreams);
      setProducts(publicData.products);
      setCommunities(publicData.communities);
      setAdMobEnabledState(publicData.adMobEnabled);
      setStartIoEnabledState(publicData.startIoEnabled);
      setThreads([]);
      setMessagesMap({});
      setNotifications([]);
      setOrders([]);
      setTransactions([]);
      setReports([]);
    }
  }, []);

  const refreshCloudData = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;
    try {
      const { data } = await client.auth.getUser();
      await hydrateFromSupabase(client, data?.user || null);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Unable to refresh cloud data', 'error');
    }
  }, [hydrateFromSupabase, showNotice]);

  useEffect(() => {
    let isMounted = true;
    let authUnsubscribe: (() => void) | undefined;
    let channelUnsubscribe: (() => void) | undefined;

    const bootstrapApp = async () => {
      try {
        const result = initializeSupabase();
        if (!isMounted) return;

        clientRef.current = result.client;
        setSupabaseStatus(result.status);
        if (result.error) {
          setInitError(result.error);
        }

        const client = result.client;
        if (client) {
          try {
            const { data, error } = await client.auth.getSession();
            if (!isMounted) return;

            if (error) {
              setInitError(error.message);
            }
            await hydrateFromSupabase(client, data?.session?.user || null);
            if (!isMounted) return;

            const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
              if (!isMounted) return;
              hydrateFromSupabase(client, session?.user || null).catch(() => {});
            });
            authUnsubscribe = () => {
              authListener?.subscription?.unsubscribe();
            };

            const channel = client
              .channel('momi-core-realtime')
              .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
                if (isMounted) refreshCloudData();
              })
              .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => {
                if (isMounted) refreshCloudData();
              })
              .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, () => {
                if (isMounted) refreshCloudData();
              })
              .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => {
                if (isMounted) refreshCloudData();
              })
              .on('postgres_changes', { event: '*', schema: 'public', table: 'credit_transactions' }, () => {
                if (isMounted) refreshCloudData();
              })
              .on('postgres_changes', { event: '*', schema: 'public', table: 'wallets' }, () => {
                if (isMounted) refreshCloudData();
              })
              .subscribe();

            channelUnsubscribe = () => {
              client.removeChannel(channel).catch(() => {});
            };
          } catch (sessionErr) {
            if (!isMounted) return;
            setSupabaseStatus('error');
            setInitError(
              sessionErr instanceof Error ? sessionErr.message : 'Unable to restore session'
            );
          }
        } else {
          // Local fallback mode when Supabase environment keys are not configured
          setIsAuthenticated(true);
          setCurrentUser(CURRENT_USER);
        }
      } catch (bootErr) {
        if (!isMounted) return;
        setSupabaseStatus('error');
        setInitError(bootErr instanceof Error ? bootErr.message : 'Initialization failed');
      } finally {
        if (isMounted) {
          setIsInitialized(true);
        }
      }
    };

    bootstrapApp();

    return () => {
      isMounted = false;
      try {
        authUnsubscribe?.();
        channelUnsubscribe?.();
      } catch {
        // Ignore cleanup errors on unmount
      }
    };
  }, [hydrateFromSupabase, refreshCloudData]);

  const requireSignedInForCloud = useCallback((): SupabaseClient | null => {
    const client = clientRef.current;
    if (!client || supabaseStatus !== 'ready') return null;
    if (!isAuthenticated || currentUser.id === 'guest') {
      openAuthModal();
      showNotice('Sign in to save your activity on MomiGram.', 'info');
      return null;
    }
    return client;
  }, [currentUser.id, isAuthenticated, openAuthModal, showNotice, supabaseStatus]);

  const signInWithEmail = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    const client = clientRef.current;
    if (!client) return { ok: false, error: 'Supabase is not configured.' };
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    if (data.user) {
      await hydrateFromSupabase(client, data.user);
      showNotice('Signed in to MomiGram!', 'success');
    }
    return { ok: true };
  }, [hydrateFromSupabase, showNotice]);

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      displayName: string,
      username: string
    ): Promise<AuthActionResult> => {
      const client = clientRef.current;
      if (!client) return { ok: false, error: 'Supabase is not configured.' };
      const redirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}`
          : undefined;
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: displayName.slice(0, 80),
            username: username.slice(0, 42),
          },
        },
      });
      if (error) return { ok: false, error: error.message };
      if (data.session && data.user) {
        await hydrateFromSupabase(client, data.user);
        showNotice('Welcome to MomiGram!', 'success');
        return { ok: true };
      }
      return { ok: true, needsEmailVerification: true };
    },
    [hydrateFromSupabase, showNotice]
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    const client = clientRef.current;
    if (!client) return { ok: false, error: 'Supabase is not configured.' };
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}`
        : undefined;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    const client = clientRef.current;
    if (client) {
      await client.auth.signOut();
      await hydrateFromSupabase(client, null);
      showNotice('Signed out cleanly.', 'info');
    }
  }, [hydrateFromSupabase, showNotice]);

  const updateProfile = useCallback(
    async (updates: { name: string; handle: string; bio: string }): Promise<boolean> => {
      if (supabaseStatus === 'ready') {
        const client = requireSignedInForCloud();
        if (!client) return false;
        try {
          await updateProfileInSupabase(client, currentUser.id, updates);
          await refreshCloudData();
          showNotice('Profile updated!', 'success');
          return true;
        } catch (err) {
          showNotice(err instanceof Error ? err.message : 'Unable to update profile', 'error');
          return false;
        }
      }
      setCurrentUser((prev) => ({
        ...prev,
        name: updates.name.trim() || prev.name,
        handle: updates.handle.startsWith('@') ? updates.handle : `@${updates.handle}`,
        bio: updates.bio,
      }));
      showNotice('Profile updated locally.', 'success');
      return true;
    },
    [currentUser.id, refreshCloudData, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const setAdMobEnabled = useCallback(
    (enabled: boolean) => {
      setAdMobEnabledState(enabled);
      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && currentUser.role === 'ADMIN') {
        updateAppConfigInSupabase(client, { admob_enabled: enabled }).catch(() => {});
      }
    },
    [currentUser.role, supabaseStatus]
  );

  const setStartIoEnabled = useCallback(
    (enabled: boolean) => {
      setStartIoEnabledState(enabled);
      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && currentUser.role === 'ADMIN') {
        updateAppConfigInSupabase(client, { start_io_enabled: enabled }).catch(() => {});
      }
    },
    [currentUser.role, supabaseStatus]
  );

  const toggleLikePost = useCallback(
    (postId: string) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      let nextLiked = false;
      let nextCount = 0;

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            nextLiked = !p.isLiked;
            nextCount = nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1);
            return { ...p, isLiked: nextLiked, likesCount: nextCount };
          }
          return p;
        })
      );

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        toggleInteractionInSupabase(
          client,
          currentUser.id,
          'LIKED_POST',
          postId,
          nextLiked,
          nextCount
        ).catch(() => {});
      }
    },
    [currentUser.id, isAuthenticated, requireSignedInForCloud, supabaseStatus]
  );

  const toggleSavePost = useCallback(
    (postId: string) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      let nextSaved = false;

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            nextSaved = !p.isSaved;
            return { ...p, isSaved: nextSaved };
          }
          return p;
        })
      );

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        toggleInteractionInSupabase(client, currentUser.id, 'BOOKMARK', postId, nextSaved).catch(
          () => {}
        );
      }
    },
    [currentUser.id, isAuthenticated, requireSignedInForCloud, supabaseStatus]
  );

  const addComment = useCallback(
    (postId: string, text: string) => {
      if (!text.trim()) return;
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;

      const tempId = 'c_' + Date.now();
      const newComment: PostComment = {
        id: tempId,
        postId,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        text: text.trim().slice(0, 500),
        likesCount: 0,
        createdAt: 'Just now',
      };

      const targetPost = posts.find((p) => p.id === postId);
      const nextCount = (targetPost?.commentsCount || 0) + 1;

      setCommentsMap((prev) => ({
        ...prev,
        [postId]: [newComment, ...(prev[postId] || [])],
      }));
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, commentsCount: nextCount } : p))
      );

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        insertCommentToSupabase(client, currentUser.id, currentUser, postId, text, nextCount)
          .then((savedId) => {
            if (savedId) {
              setCommentsMap((prev) => ({
                ...prev,
                [postId]: (prev[postId] || []).map((c) => (c.id === tempId ? { ...c, id: savedId } : c)),
              }));
            }
          })
          .catch((err) => {
            showNotice(err instanceof Error ? err.message : 'Unable to post comment', 'error');
          });
      }
    },
    [currentUser, isAuthenticated, posts, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const deleteComment = useCallback(
    (postId: string, commentId: string) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      const targetPost = posts.find((p) => p.id === postId);
      const nextCount = Math.max(0, (targetPost?.commentsCount || 1) - 1);

      setCommentsMap((prev) => ({
        ...prev,
        [postId]: (prev[postId] || []).filter((c) => c.id !== commentId),
      }));
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, commentsCount: nextCount } : p))
      );

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        deleteCommentFromSupabase(client, commentId, postId, nextCount).catch(() => {});
      }
    },
    [isAuthenticated, posts, requireSignedInForCloud, supabaseStatus]
  );

  const createPost = useCallback(
    (postData: Partial<Post>) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;

      const tempId = 'post_' + Date.now();
      const newPost: Post = {
        id: tempId,
        userId: currentUser.id,
        userName: currentUser.name,
        userHandle: currentUser.handle,
        userAvatar: currentUser.avatar,
        verified: currentUser.verified,
        type: postData.type || 'post',
        mediaUrls: postData.mediaUrls || [
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
        ],
        mediaType: postData.mediaType || 'image',
        caption: postData.caption || '',
        hashtags: postData.hashtags || [],
        mentions: postData.mentions || [],
        location: postData.location || 'Pakistan',
        communityName: postData.communityName,
        likesCount: 0,
        viewsCount: 1,
        commentsCount: 0,
        sharesCount: 0,
        isLiked: false,
        isSaved: false,
        filterBadge: postData.filterBadge || 'Natural',
        musicTrack: postData.musicTrack,
        createdAt: 'Just now',
        chapters: postData.chapters,
      };
      setPosts((prev) => [newPost, ...prev]);
      setActiveScreen('home');

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        insertPostToSupabase(client, currentUser.id, currentUser, postData)
          .then((saved) => {
            if (saved?.id) {
              setPosts((prev) => prev.map((p) => (p.id === tempId ? { ...p, id: saved.id } : p)));
            }
            showNotice('Post published to MomiGram!', 'success');
          })
          .catch((err) => {
            setPosts((prev) => prev.filter((p) => p.id !== tempId));
            showNotice(err instanceof Error ? err.message : 'Unable to publish post', 'error');
          });
      } else {
        showNotice('Post published!', 'success');
      }
    },
    [currentUser, isAuthenticated, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const deletePost = useCallback(
    (postId: string) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      setPosts((prev) => prev.filter((p) => p.id !== postId));

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        deletePostFromSupabase(client, postId)
          .then(() => showNotice('Post deleted.', 'info'))
          .catch((err) => showNotice(err instanceof Error ? err.message : 'Delete failed', 'error'));
      } else {
        showNotice('Post deleted.', 'info');
      }
    },
    [isAuthenticated, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const sendMessage = useCallback(
    (
      threadId: string,
      text: string,
      type: 'text' | 'image' | 'audio' | 'game_invite' = 'text',
      gameInvite?: any
    ) => {
      if (!text.trim() && !gameInvite) return;
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;

      const msg: ChatMessage = {
        id: 'm_' + Date.now(),
        threadId,
        senderId: currentUser.id,
        text,
        type,
        gameInvite,
        createdAt: 'Just now',
      };
      setMessagesMap((prev) => ({
        ...prev,
        [threadId]: [...(prev[threadId] || []), msg],
      }));
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId ? { ...t, lastMessage: text || 'Game Invite', updatedAt: 'Just now' } : t
        )
      );

      const client = clientRef.current;
      const targetThread = threads.find((t) => t.id === threadId);
      if (client && supabaseStatus === 'ready' && isAuthenticated && targetThread) {
        sendMessageToSupabase(client, currentUser.id, currentUser, targetThread, text, type).catch(
          (err) => showNotice(err instanceof Error ? err.message : 'Message send failed', 'error')
        );
      }
    },
    [currentUser, isAuthenticated, requireSignedInForCloud, showNotice, supabaseStatus, threads]
  );

  const startNewThread = useCallback(
    (participant: { id: string; name: string; avatar: string }) => {
      const existing = threads.find((t) => t.participant.id === participant.id);
      if (existing) return existing.id;

      const newId = 'thread_' + Date.now();
      const newThread: ChatThread = {
        id: newId,
        participant: { ...participant, online: true },
        lastMessage: 'Started conversation',
        updatedAt: 'Just now',
        unreadCount: 0,
      };
      setThreads((prev) => [newThread, ...prev]);

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        createOrFindThreadInSupabase(client, currentUser.id, currentUser, participant)
          .then((realId) => {
            setThreads((prev) => prev.map((t) => (t.id === newId ? { ...t, id: realId } : t)));
          })
          .catch(() => {});
      }

      return newId;
    },
    [currentUser, isAuthenticated, supabaseStatus, threads]
  );

  const buyCreditsPack = useCallback(
    (_packName: string, credits: number, pricePkr: number) => {
      if (supabaseStatus === 'ready') {
        if (!requireSignedInForCloud()) return;
        showNotice('Submit a PKR Transfer request for verified cloud credit top-up.', 'info');
        return;
      }
      setCurrentUser((prev) => ({ ...prev, walletBalance: prev.walletBalance + credits }));
      const tx: CreditTransaction = {
        id: 'tx_' + Date.now(),
        userId: currentUser.id,
        type: 'purchase_instant',
        amountCredits: credits,
        amountPkr: pricePkr,
        status: 'completed',
        createdAt: 'Just now',
      };
      setTransactions((prev) => [tx, ...prev]);
      showNotice(`Added ${credits.toLocaleString()} credits to your wallet.`, 'success');
    },
    [currentUser.id, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const submitPkrTransfer = useCallback(
    (method: 'jazzcash' | 'easypaisa' | 'bank', tid: string, amountPkr: number, credits: number) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      const tempId = 'tx_' + Date.now();
      const tx: CreditTransaction = {
        id: tempId,
        userId: currentUser.id,
        type: method === 'jazzcash' ? 'pkr_jazzcash' : method === 'easypaisa' ? 'pkr_easypaisa' : 'pkr_bank',
        amountCredits: credits,
        amountPkr,
        status: 'pending',
        tid,
        createdAt: 'Just now',
      };
      setTransactions((prev) => [tx, ...prev]);

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        insertPkrTransferToSupabase(client, currentUser.id, currentUser, method, tid, amountPkr, credits)
          .then((realId) => {
            setTransactions((prev) => prev.map((item) => (item.id === tempId ? { ...item, id: realId } : item)));
          })
          .catch((err) => {
            setTransactions((prev) => prev.filter((item) => item.id !== tempId));
            showNotice(err instanceof Error ? err.message : 'Unable to submit PKR transfer', 'error');
          });
      }
    },
    [currentUser, isAuthenticated, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const placeOrder = useCallback(
    (product: MarketplaceProduct, address: string) => {
      if (supabaseStatus === 'ready') {
        const client = requireSignedInForCloud();
        if (!client) return false;
        insertMarketOrderToSupabase(client, currentUser.id, currentUser, product, address)
          .then((orderId) => {
            const newOrder: MarketOrder = {
              id: orderId,
              productId: product.id,
              productTitle: product.title,
              productImage: product.images[0],
              buyerId: currentUser.id,
              shippingAddress: address,
              totalPkr: product.pricePkr,
              status: 'pending',
              createdAt: 'Just now',
            };
            setOrders((prev) => [newOrder, ...prev]);
            showNotice(`Order placed for ${product.title}!`, 'success');
          })
          .catch((err) => {
            showNotice(err instanceof Error ? err.message : 'Unable to place order', 'error');
          });
        return true;
      }

      if (currentUser.pkrBalance < product.pricePkr) {
        showNotice('Insufficient PKR balance! Please top up your wallet via EasyPaisa or JazzCash.', 'error');
        return false;
      }
      setCurrentUser((prev) => ({ ...prev, pkrBalance: prev.pkrBalance - product.pricePkr }));
      const newOrder: MarketOrder = {
        id: 'ord_' + Date.now(),
        productId: product.id,
        productTitle: product.title,
        productImage: product.images[0],
        buyerId: currentUser.id,
        shippingAddress: address,
        totalPkr: product.pricePkr,
        status: 'pending',
        createdAt: 'Just now',
      };
      setOrders((prev) => [newOrder, ...prev]);
      showNotice(`Order placed for ${product.title}!`, 'success');
      return true;
    },
    [currentUser, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const sendLiveGift = useCallback(
    (streamId: string, giftName: string, costCredits: number) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return false;
      if (currentUser.walletBalance < costCredits) {
        showNotice('Insufficient MomiGram Credits! Please top up in Wallet.', 'error');
        return false;
      }
      setCurrentUser((prev) => ({ ...prev, walletBalance: prev.walletBalance - costCredits }));
      setLiveStreams((prev) =>
        prev.map((s) => (s.id === streamId ? { ...s, giftsReceived: s.giftsReceived + costCredits } : s))
      );

      const client = clientRef.current;
      const targetStream = liveStreams.find((s) => s.id === streamId);
      if (client && supabaseStatus === 'ready' && isAuthenticated && targetStream) {
        client
          .rpc('send_live_gift', {
            p_recipient_uid: targetStream.hostId,
            p_stream_id: streamId,
            p_gift_key: giftName.toLowerCase().replace(/\s+/g, '_'),
            p_gift_name: giftName,
            p_credits: costCredits,
          })
          .then(({ error }) => {
            if (error) showNotice(error.message, 'error');
          });
      }
      return true;
    },
    [currentUser.walletBalance, isAuthenticated, liveStreams, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const reportContent = useCallback(
    (
      targetId: string,
      targetType: ContentReport['targetType'],
      reason: ContentReport['reason'],
      notes: string
    ) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      const tempId = 'rep_' + Date.now();
      const rep: ContentReport = {
        id: tempId,
        targetId,
        targetType,
        reporterId: currentUser.id,
        reason,
        notes,
        status: 'pending',
        createdAt: 'Just now',
      };
      setReports((prev) => [rep, ...prev]);
      showNotice('Report submitted securely. Our moderation team will review within 24 hours.', 'success');

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        insertReportToSupabase(client, currentUser.id, currentUser, targetId, targetType, reason, notes).catch(
          () => {}
        );
      }
    },
    [currentUser, isAuthenticated, requireSignedInForCloud, showNotice, supabaseStatus]
  );

  const resolveReport = useCallback(
    (reportId: string, action: 'remove' | 'dismiss') => {
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, status: action === 'remove' ? 'resolved_removed' : 'dismissed' }
            : r
        )
      );
      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated && currentUser.role === 'ADMIN') {
        resolveReportInSupabase(client, reportId, action, currentUser.id, currentUser.handle).catch(
          (err) => showNotice(err instanceof Error ? err.message : 'Unable to resolve report', 'error')
        );
      }
    },
    [currentUser.handle, currentUser.id, currentUser.role, isAuthenticated, showNotice, supabaseStatus]
  );

  const approvePkrTransaction = useCallback(
    (txId: string, approve: boolean) => {
      const targetTx = transactions.find((t) => t.id === txId);
      setTransactions((prev) =>
        prev.map((t) => (t.id === txId ? { ...t, status: approve ? 'approved' : 'rejected' } : t))
      );
      if (approve && targetTx && targetTx.status === 'pending' && targetTx.userId === currentUser.id) {
        setCurrentUser((u) => ({ ...u, walletBalance: u.walletBalance + targetTx.amountCredits }));
      }
      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated && currentUser.role === 'ADMIN' && targetTx) {
        resolvePkrTransferInSupabase(client, targetTx, approve)
          .then(() => refreshCloudData())
          .catch((err) => showNotice(err instanceof Error ? err.message : 'Approval failed', 'error'));
      }
    },
    [currentUser.id, currentUser.role, isAuthenticated, refreshCloudData, showNotice, supabaseStatus, transactions]
  );

  const joinCommunity = useCallback(
    (communityId: string) => {
      if (supabaseStatus === 'ready' && !requireSignedInForCloud()) return;
      const target = communities.find((c) => c.id === communityId);
      if (!target) return;
      const nextJoin = !target.isJoined;

      setCommunities((prev) =>
        prev.map((c) =>
          c.id === communityId
            ? {
                ...c,
                isJoined: nextJoin,
                membersCount: nextJoin ? c.membersCount + 1 : Math.max(0, c.membersCount - 1),
              }
            : c
        )
      );

      const client = clientRef.current;
      if (client && supabaseStatus === 'ready' && isAuthenticated) {
        toggleCommunityMembershipInSupabase(client, currentUser.id, currentUser, target, nextJoin).catch(
          () => {}
        );
      }
    },
    [communities, currentUser, isAuthenticated, requireSignedInForCloud, supabaseStatus]
  );

  const contextValue = useMemo<MomiContextType>(() => ({
    isInitialized,
    supabaseStatus,
    initError,
    statusNotice,
    showNotice,
    clearNotice,
    activeScreen,
    setActiveScreen,
    isAuthenticated,
    setIsAuthenticated,
    authEmail,
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    updateProfile,
    refreshCloudData,
    currentUser,
    setCurrentUser,
    themeMode,
    setThemeMode,
    colorPalette,
    setColorPalette,
    posts,
    stories,
    liveStreams,
    commentsMap,
    communities,
    products,
    orders,
    threads,
    messagesMap,
    notifications,
    transactions,
    reports,
    adMobEnabled,
    setAdMobEnabled,
    startIoEnabled,
    setStartIoEnabled,
    toggleLikePost,
    toggleSavePost,
    addComment,
    deleteComment,
    createPost,
    deletePost,
    sendMessage,
    startNewThread,
    buyCreditsPack,
    submitPkrTransfer,
    placeOrder,
    sendLiveGift,
    reportContent,
    resolveReport,
    approvePkrTransaction,
    joinCommunity,
  }), [
    isInitialized,
    supabaseStatus,
    initError,
    statusNotice,
    showNotice,
    clearNotice,
    activeScreen,
    isAuthenticated,
    authEmail,
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    updateProfile,
    refreshCloudData,
    currentUser,
    themeMode,
    colorPalette,
    posts,
    stories,
    liveStreams,
    commentsMap,
    communities,
    products,
    orders,
    threads,
    messagesMap,
    notifications,
    transactions,
    reports,
    adMobEnabled,
    setAdMobEnabled,
    startIoEnabled,
    setStartIoEnabled,
    toggleLikePost,
    toggleSavePost,
    addComment,
    deleteComment,
    createPost,
    deletePost,
    sendMessage,
    startNewThread,
    buyCreditsPack,
    submitPkrTransfer,
    placeOrder,
    sendLiveGift,
    reportContent,
    resolveReport,
    approvePkrTransaction,
    joinCommunity,
  ]);

  return (
    <MomiContext.Provider value={contextValue}>
      {children}
    </MomiContext.Provider>
  );
};

export const useMomi = (): MomiContextType => {
  const context = useContext(MomiContext);
  if (!context) {
    throw new Error('useMomi must be used within MomiProvider');
  }
  return context;
};
