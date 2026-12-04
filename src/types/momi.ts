export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorPalette = 'emerald_maroon' | 'white_grey' | 'gold_emerald';

export type UserRole = 'USER' | 'MODERATOR' | 'EDITOR' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  verified: boolean;
  tier: 'Standard' | 'Supporter' | 'Creator Pro' | 'VIP Patron';
  role: UserRole;
  followersCount: number;
  followingCount: number;
  walletBalance: number; // Credits
  pkrBalance: number;
  isMerchant: boolean;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'canvas';
  caption?: string;
  createdAt: string;
  expiresAt: string;
  viewed: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  likesCount: number;
  createdAt: string;
  isLiked?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  verified: boolean;
  type: 'post' | 'clip' | 'story' | 'marketplace' | 'community';
  mediaUrls: string[];
  mediaType: 'image' | 'video' | 'carousel' | 'canvas';
  caption: string;
  hashtags: string[];
  mentions: string[];
  location?: string;
  communityId?: string;
  communityName?: string;
  likesCount: number;
  viewsCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  isBoosted?: boolean;
  filterBadge?: string;
  musicTrack?: string;
  createdAt: string;
  chapters?: { timestamp: string; title: string }[];
}

export interface LiveStream {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  title: string;
  viewerCount: number;
  category: string;
  isLive: boolean;
  thumbnailUrl: string;
  giftsReceived: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  text: string;
  mediaUrl?: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'game_invite';
  gameInvite?: {
    game: 'ludo' | 'pool';
    roomCode: string;
    stakedCredits: number;
  };
  createdAt: string;
}

export interface ChatThread {
  id: string;
  participant: {
    id: string;
    name: string;
    avatar: string;
    online: boolean;
  };
  lastMessage: string;
  updatedAt: string;
  unreadCount: number;
}

export interface NotificationItem {
  id: string;
  userId: string;
  actorName: string;
  actorAvatar: string;
  type: 'like' | 'comment' | 'follow' | 'gift' | 'boost' | 'system' | 'game';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface CommunityPageOrGroup {
  id: string;
  name: string;
  handle: string;
  type: 'page' | 'group';
  avatar: string;
  banner: string;
  description: string;
  membersCount: number;
  isJoined: boolean;
  category: string;
}

export interface MarketplaceProduct {
  id: string;
  merchantId: string;
  merchantName: string;
  title: string;
  description: string;
  pricePkr: number;
  priceCredits: number;
  images: string[];
  category: string;
  stock: number;
  freeShipping: boolean;
  rating: number;
  discountBadge?: string;
}

export interface MarketOrder {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string;
  buyerId: string;
  shippingAddress: string;
  totalPkr: number;
  status: 'pending' | 'shipping' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface GameRoom {
  id: string;
  roomCode: string;
  game: 'ludo' | 'pool';
  hostId: string;
  hostName: string;
  guestId?: string;
  guestName?: string;
  stakedCredits: number;
  status: 'waiting' | 'active' | 'completed';
  winnerId?: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  type: 'purchase_instant' | 'pkr_jazzcash' | 'pkr_easypaisa' | 'pkr_bank' | 'gift_sent' | 'gift_received' | 'boost_spend' | 'game_reward';
  amountCredits: number;
  amountPkr?: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  tid?: string;
  createdAt: string;
}

export interface ContentReport {
  id: string;
  targetId: string;
  targetType: 'post' | 'comment' | 'live' | 'user' | 'product';
  reporterId: string;
  reason: 'VIOLENCE_GRAPHIC' | 'SEXUAL_NUDITY' | 'HARASSMENT_SPAM' | 'MARKETPLACE_SAFETY';
  notes: string;
  status: 'pending' | 'resolved_removed' | 'dismissed';
  createdAt: string;
}
