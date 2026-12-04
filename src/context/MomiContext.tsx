import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  UserProfile, Post, Story, LiveStream, ChatThread, ChatMessage,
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
  currentUser: UserProfile;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  colorPalette: ColorPalette;
  setColorPalette: (palette: ColorPalette) => void;
  androidFrameMode: boolean;
  setAndroidFrameMode: (enabled: boolean) => void;

  posts: Post[];
  stories: Story[];
  liveStreams: LiveStream[];
  commentsMap: Record<string, any[]>;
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

  // Actions
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  deleteComment: (postId: string, commentId: string) => void;
  createPost: (post: Partial<Post>) => void;
  deletePost: (postId: string) => void;
  sendMessage: (threadId: string, text: string, type?: 'text' | 'image' | 'audio' | 'game_invite', gameInvite?: any) => void;
  startNewThread: (participant: { id: string; name: string; avatar: string }) => string;
  buyCreditsWithGoogle: (packName: string, credits: number, pricePkr: number) => void;
  submitPkrTransfer: (method: 'jazzcash' | 'easypaisa' | 'bank', tid: string, amountPkr: number, credits: number) => void;
  placeOrder: (product: MarketplaceProduct, address: string) => boolean;
  sendLiveGift: (streamId: string, giftName: string, costCredits: number) => boolean;
  reportContent: (targetId: string, targetType: any, reason: any, notes: string) => void;
  resolveReport: (reportId: string, action: 'remove' | 'dismiss') => void;
  approvePkrTransaction: (txId: string, approve: boolean) => void;
  joinCommunity: (communityId: string) => void;
}

const PREF_THEME_KEY = 'momi_theme_mode';
const PREF_PALETTE_KEY = 'momi_color_palette';
const PREF_ANDROID_FRAME_KEY = 'momi_android_frame_mode';

const MomiContext = createContext<MomiContextType | undefined>(undefined);

export const MomiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseInitStatus>('initializing');
  const [initError, setInitError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<StatusNotice | null>(null);

  const [activeScreen, setActiveScreen] = useState<ScreenTab>('home');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => CURRENT_USER);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readJsonStorage<ThemeMode>(PREF_THEME_KEY, 'dark')
  );
  const [colorPalette, setColorPalette] = useState<ColorPalette>(() =>
    readJsonStorage<ColorPalette>(PREF_PALETTE_KEY, 'emerald_maroon')
  );
  const [androidFrameMode, setAndroidFrameMode] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREF_ANDROID_FRAME_KEY, true)
  );

  const [posts, setPosts] = useState<Post[]>(() => INITIAL_POSTS);
  const [stories] = useState<Story[]>(() => INITIAL_STORIES);
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>(() => INITIAL_LIVE_STREAMS);
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>(() => INITIAL_COMMENTS);
  const [communities, setCommunities] = useState<CommunityPageOrGroup[]>(() => INITIAL_COMMUNITIES);
  const [products] = useState<MarketplaceProduct[]>(() => INITIAL_MARKETPLACE_PRODUCTS);
  const [orders, setOrders] = useState<MarketOrder[]>([]);
  const [threads, setThreads] = useState<ChatThread[]>(() => INITIAL_THREADS);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(() => INITIAL_MESSAGES);
  const [notifications] = useState<NotificationItem[]>(() => INITIAL_NOTIFICATIONS);
  const [transactions, setTransactions] = useState<CreditTransaction[]>(() => INITIAL_TRANSACTIONS);
  const [reports, setReports] = useState<ContentReport[]>(() => INITIAL_REPORTS);

  const [adMobEnabled, setAdMobEnabled] = useState<boolean>(true);
  const [startIoEnabled, setStartIoEnabled] = useState<boolean>(true);

  const showNotice = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setStatusNotice({ message, type });
  }, []);

  const clearNotice = useCallback(() => {
    setStatusNotice(null);
  }, []);

  // Auto-dismiss non-blocking notices safely
  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => {
      setStatusNotice(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  // Persist appearance preferences safely outside render
  useEffect(() => {
    writeJsonStorage(PREF_THEME_KEY, themeMode);
  }, [themeMode]);

  useEffect(() => {
    writeJsonStorage(PREF_PALETTE_KEY, colorPalette);
  }, [colorPalette]);

  useEffect(() => {
    writeJsonStorage(PREF_ANDROID_FRAME_KEY, androidFrameMode);
  }, [androidFrameMode]);

  // Ordered, non-blocking startup sequence: initialize Supabase -> restore session -> mark ready
  useEffect(() => {
    let isMounted = true;
    let authUnsubscribe: (() => void) | undefined;

    const bootstrapApp = async () => {
      try {
        const result = initializeSupabase();
        if (!isMounted) return;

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
            } else if (data?.session?.user) {
              const supaUser = data.session.user;
              const metadata = supaUser.user_metadata || {};
              setIsAuthenticated(true);
              setCurrentUser(prev => ({
                ...prev,
                id: supaUser.id || prev.id,
                name: typeof metadata.full_name === 'string' && metadata.full_name.trim()
                  ? metadata.full_name
                  : prev.name,
                avatar: typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim()
                  ? metadata.avatar_url
                  : prev.avatar,
              }));
            }

            const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
              if (!isMounted) return;
              if (session?.user) {
                setIsAuthenticated(true);
              }
            });
            authUnsubscribe = () => {
              authListener?.subscription?.unsubscribe();
            };
          } catch (sessionErr) {
            if (!isMounted) return;
            setSupabaseStatus('error');
            setInitError(
              sessionErr instanceof Error ? sessionErr.message : 'Unable to restore session'
            );
          }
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
      } catch {
        // Ignore cleanup errors on unmount
      }
    };
  }, []);

  const toggleLikePost = useCallback((postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likesCount: isLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1)
        };
      }
      return p;
    }));
  }, []);

  const toggleSavePost = useCallback((postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, isSaved: !p.isSaved };
      }
      return p;
    }));
  }, []);

  const addComment = useCallback((postId: string, text: string) => {
    if (!text.trim()) return;
    const newComment = {
      id: 'c_' + Date.now(),
      postId,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text,
      likesCount: 0,
      createdAt: 'Just now',
    };
    setCommentsMap(prev => ({
      ...prev,
      [postId]: [newComment, ...(prev[postId] || [])]
    }));
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p));
  }, [currentUser.avatar, currentUser.id, currentUser.name]);

  const deleteComment = useCallback((postId: string, commentId: string) => {
    setCommentsMap(prev => ({
      ...prev,
      [postId]: (prev[postId] || []).filter(c => c.id !== commentId)
    }));
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) } : p));
  }, []);

  const createPost = useCallback((postData: Partial<Post>) => {
    const newPost: Post = {
      id: 'post_' + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      userHandle: currentUser.handle,
      userAvatar: currentUser.avatar,
      verified: currentUser.verified,
      type: postData.type || 'post',
      mediaUrls: postData.mediaUrls || ['https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80'],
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
    setPosts(prev => [newPost, ...prev]);
    setActiveScreen('home');
    showNotice('Post published!', 'success');
  }, [currentUser, showNotice]);

  const deletePost = useCallback((postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    showNotice('Post deleted.', 'info');
  }, [showNotice]);

  const sendMessage = useCallback((
    threadId: string,
    text: string,
    type: 'text' | 'image' | 'audio' | 'game_invite' = 'text',
    gameInvite?: any
  ) => {
    if (!text.trim() && !gameInvite) return;
    const msg: ChatMessage = {
      id: 'm_' + Date.now(),
      threadId,
      senderId: currentUser.id,
      text,
      type,
      gameInvite,
      createdAt: 'Just now',
    };
    setMessagesMap(prev => ({
      ...prev,
      [threadId]: [...(prev[threadId] || []), msg]
    }));
    setThreads(prev => prev.map(t => t.id === threadId ? { ...t, lastMessage: text || 'Game Invite', updatedAt: 'Just now' } : t));
  }, [currentUser.id]);

  const startNewThread = useCallback((participant: { id: string; name: string; avatar: string }) => {
    const existing = threads.find(t => t.participant.id === participant.id);
    if (existing) return existing.id;
    const newId = 'thread_' + Date.now();
    const newThread: ChatThread = {
      id: newId,
      participant: { ...participant, online: true },
      lastMessage: 'Started conversation',
      updatedAt: 'Just now',
      unreadCount: 0,
    };
    setThreads(prev => [newThread, ...prev]);
    return newId;
  }, [threads]);

  const buyCreditsWithGoogle = useCallback((_packName: string, credits: number, pricePkr: number) => {
    setCurrentUser(prev => ({ ...prev, walletBalance: prev.walletBalance + credits }));
    const tx: CreditTransaction = {
      id: 'tx_' + Date.now(),
      userId: currentUser.id,
      type: 'purchase_google',
      amountCredits: credits,
      amountPkr: pricePkr,
      status: 'completed',
      createdAt: 'Just now',
    };
    setTransactions(prev => [tx, ...prev]);
    showNotice(`Added ${credits.toLocaleString()} credits to your wallet.`, 'success');
  }, [currentUser.id, showNotice]);

  const submitPkrTransfer = useCallback((
    method: 'jazzcash' | 'easypaisa' | 'bank',
    tid: string,
    amountPkr: number,
    credits: number
  ) => {
    const tx: CreditTransaction = {
      id: 'tx_' + Date.now(),
      userId: currentUser.id,
      type: method === 'jazzcash' ? 'pkr_jazzcash' : method === 'easypaisa' ? 'pkr_easypaisa' : 'pkr_bank',
      amountCredits: credits,
      amountPkr,
      status: 'pending',
      tid,
      createdAt: 'Just now',
    };
    setTransactions(prev => [tx, ...prev]);
  }, [currentUser.id]);

  const placeOrder = useCallback((product: MarketplaceProduct, address: string) => {
    if (currentUser.pkrBalance < product.pricePkr) {
      showNotice('Insufficient PKR balance! Please top up your wallet via EasyPaisa or JazzCash.', 'error');
      return false;
    }
    setCurrentUser(prev => ({ ...prev, pkrBalance: prev.pkrBalance - product.pricePkr }));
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
    setOrders(prev => [newOrder, ...prev]);
    showNotice(`Order placed for ${product.title}!`, 'success');
    return true;
  }, [currentUser.id, currentUser.pkrBalance, showNotice]);

  const sendLiveGift = useCallback((streamId: string, _giftName: string, costCredits: number) => {
    if (currentUser.walletBalance < costCredits) {
      showNotice('Insufficient Momi Credits! Please top up in Wallet.', 'error');
      return false;
    }
    setCurrentUser(prev => ({ ...prev, walletBalance: prev.walletBalance - costCredits }));
    setLiveStreams(prev => prev.map(s => s.id === streamId ? { ...s, giftsReceived: s.giftsReceived + costCredits } : s));
    return true;
  }, [currentUser.walletBalance, showNotice]);

  const reportContent = useCallback((targetId: string, targetType: any, reason: any, notes: string) => {
    const rep: ContentReport = {
      id: 'rep_' + Date.now(),
      targetId,
      targetType,
      reporterId: currentUser.id,
      reason,
      notes,
      status: 'pending',
      createdAt: 'Just now',
    };
    setReports(prev => [rep, ...prev]);
    showNotice('Report submitted securely. Our moderation team will review within 24 hours.', 'success');
  }, [currentUser.id, showNotice]);

  const resolveReport = useCallback((reportId: string, action: 'remove' | 'dismiss') => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: action === 'remove' ? 'resolved_removed' : 'dismissed' } : r));
  }, []);

  const approvePkrTransaction = useCallback((txId: string, approve: boolean) => {
    const targetTx = transactions.find(t => t.id === txId);
    setTransactions(prev => prev.map(t => (
      t.id === txId ? { ...t, status: approve ? 'approved' : 'rejected' } : t
    )));
    if (approve && targetTx && targetTx.status === 'pending') {
      setCurrentUser(u => ({ ...u, walletBalance: u.walletBalance + targetTx.amountCredits }));
    }
  }, [transactions]);

  const joinCommunity = useCallback((communityId: string) => {
    setCommunities(prev => prev.map(c => c.id === communityId ? { ...c, isJoined: !c.isJoined, membersCount: c.isJoined ? Math.max(0, c.membersCount - 1) : c.membersCount + 1 } : c));
  }, []);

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
    currentUser,
    setCurrentUser,
    themeMode,
    setThemeMode,
    colorPalette,
    setColorPalette,
    androidFrameMode,
    setAndroidFrameMode,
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
    buyCreditsWithGoogle,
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
    currentUser,
    themeMode,
    colorPalette,
    androidFrameMode,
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
    startIoEnabled,
    toggleLikePost,
    toggleSavePost,
    addComment,
    deleteComment,
    createPost,
    deletePost,
    sendMessage,
    startNewThread,
    buyCreditsWithGoogle,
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
