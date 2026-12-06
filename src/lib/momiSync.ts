import type { SupabaseClient, User } from '@supabase/supabase-js';
import type {
  ChatMessage,
  ChatThread,
  CommunityPageOrGroup,
  ContentReport,
  CreditTransaction,
  LiveStream,
  MarketplaceProduct,
  MarketOrder,
  NotificationItem,
  Post,
  PostComment,
  Story,
  UserProfile,
  UserRole,
} from '../types/momi';

export const ADMIN_EMAIL = 'syali6511@gmail.com';
const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
const DEFAULT_POST_IMAGE =
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80';
const DEFAULT_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=80';

export function sanitizeMediaUrl(url: string | null | undefined, fallback = DEFAULT_AVATAR): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('data:image/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject invalid or unsafe schemes (e.g. javascript:)
  }
  return fallback;
}

export function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return 'Just now';
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return isoDate;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function mapTier(dbTier?: string | null): UserProfile['tier'] {
  switch (dbTier) {
    case 'VIP':
      return 'VIP Patron';
    case 'CREATOR_PRO':
      return 'Creator Pro';
    case 'SUPPORTER':
      return 'Supporter';
    default:
      return 'Standard';
  }
}

function mapRole(dbRole?: string | null, email?: string | null): UserRole {
  if (email && email.trim().toLowerCase() === ADMIN_EMAIL) {
    return 'ADMIN';
  }
  if (dbRole === 'MODERATOR' || dbRole === 'EDITOR') {
    return dbRole;
  }
  return 'USER';
}

function sanitizeUsername(raw: string, fallbackUid: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '_')
    .slice(0, 42);
  if (cleaned.length >= 2) return cleaned;
  return `momi_${fallbackUid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10) || 'user'}`;
}

export function createGuestUser(): UserProfile {
  return {
    id: 'guest',
    name: 'MomiGram Guest',
    handle: '@guest',
    avatar: DEFAULT_AVATAR,
    bio: 'Sign in to publish posts, send messages, place orders, and sync your wallet across devices.',
    verified: false,
    tier: 'Standard',
    role: 'USER',
    followersCount: 0,
    followingCount: 0,
    walletBalance: 0,
    pkrBalance: 0,
    isMerchant: false,
  };
}

export async function ensureUserProfileAndWallet(
  client: SupabaseClient,
  supaUser: User
): Promise<{ profile: UserProfile; isAdmin: boolean }> {
  const uid = supaUser.id;
  const email = (supaUser.email || '').trim().toLowerCase();
  const isAdmin = email === ADMIN_EMAIL;
  const metadata = (supaUser.user_metadata || {}) as Record<string, unknown>;

  const rawDisplay =
    typeof metadata.full_name === 'string' && metadata.full_name.trim()
      ? metadata.full_name.trim().slice(0, 80)
      : typeof metadata.name === 'string' && metadata.name.trim()
        ? metadata.name.trim().slice(0, 80)
        : email.split('@')[0] || 'MomiGram Creator';

  const rawHandleSource =
    typeof metadata.username === 'string' && metadata.username.trim()
      ? metadata.username
      : email.split('@')[0] || uid;

  const avatarUrl =
    typeof metadata.avatar_url === 'string'
      ? sanitizeMediaUrl(metadata.avatar_url, DEFAULT_AVATAR)
      : DEFAULT_AVATAR;

  const { data: existingProfile } = await client
    .from('profiles')
    .select('*')
    .eq('user_id', uid)
    .maybeSingle();

  let profileRow = existingProfile;

  if (!profileRow) {
    const candidateUsername = sanitizeUsername(rawHandleSource, uid);
    const { data: inserted, error: insertErr } = await client
      .from('profiles')
      .upsert(
        {
          user_id: uid,
          username: candidateUsername,
          email,
          display_name: rawDisplay,
          bio: 'Creator on MomiGram',
          avatar_url: avatarUrl,
          is_verified: isAdmin,
          role: 'USER',
        },
        { onConflict: 'user_id' }
      )
      .select('*')
      .maybeSingle();

    if (insertErr) {
      const uniqueUsername = `${candidateUsername.slice(0, 32)}_${uid.slice(0, 6)}`;
      const { data: retryInserted } = await client
        .from('profiles')
        .upsert(
          {
            user_id: uid,
            username: uniqueUsername,
            email,
            display_name: rawDisplay,
            bio: 'Creator on MomiGram',
            avatar_url: avatarUrl,
            is_verified: isAdmin,
            role: 'USER',
          },
          { onConflict: 'user_id' }
        )
        .select('*')
        .maybeSingle();
      profileRow = retryInserted;
    } else {
      profileRow = inserted;
    }
  }

  const { data: existingWallet } = await client
    .from('wallets')
    .select('*')
    .eq('user_id', uid)
    .maybeSingle();

  let walletRow = existingWallet;
  if (!walletRow) {
    const { data: newWallet } = await client
      .from('wallets')
      .upsert({ user_id: uid }, { onConflict: 'user_id' })
      .select('*')
      .maybeSingle();
    walletRow = newWallet;
  }

  const { data: merchantRow } = await client
    .from('merchants')
    .select('user_id')
    .eq('user_id', uid)
    .maybeSingle();

  const username = String(profileRow?.username || sanitizeUsername(rawHandleSource, uid));
  const resolvedProfile: UserProfile = {
    id: uid,
    name: String(profileRow?.display_name || rawDisplay),
    handle: username.startsWith('@') ? username : `@${username}`,
    avatar: sanitizeMediaUrl(profileRow?.avatar_url || profileRow?.avatar_data, avatarUrl),
    bio: String(profileRow?.bio || 'Creator on MomiGram'),
    verified: Boolean(profileRow?.is_verified || isAdmin),
    tier: mapTier(walletRow?.account_tier),
    role: mapRole(profileRow?.role, email),
    followersCount: Number(profileRow?.followers_count || 0),
    followingCount: Number(profileRow?.following_count || 0),
    walletBalance: Number(walletRow?.balance || 0),
    pkrBalance: 0,
    isMerchant: Boolean(merchantRow),
  };

  return { profile: resolvedProfile, isAdmin };
}

export interface PublicFeedSnapshot {
  posts: Post[];
  commentsMap: Record<string, PostComment[]>;
  stories: Story[];
  liveStreams: LiveStream[];
  products: MarketplaceProduct[];
  communities: CommunityPageOrGroup[];
  adMobEnabled: boolean;
  startIoEnabled: boolean;
}

export async function fetchPublicFeedSnapshot(
  client: SupabaseClient
): Promise<PublicFeedSnapshot> {
  const [
    postsRes,
    commentsRes,
    storiesRes,
    streamsRes,
    productsRes,
    pagesRes,
    groupsRes,
    configRes,
  ] = await Promise.allSettled([
    client.from('posts').select('*').order('created_at', { ascending: false }).limit(50),
    client.from('comments').select('*').order('created_at', { ascending: false }).limit(200),
    client.from('stories').select('*').order('created_at', { ascending: false }).limit(25),
    client.from('live_streams').select('*').eq('is_live', true).order('viewer_count', { ascending: false }).limit(20),
    client.from('market_products').select('*').order('created_at', { ascending: false }).limit(40),
    client.from('pages').select('*').order('followers_count', { ascending: false }).limit(30),
    client.from('groups').select('*').order('members_count', { ascending: false }).limit(30),
    client.from('app_config').select('*').eq('id', 'monetization').maybeSingle(),
  ]);

  const postsRows = postsRes.status === 'fulfilled' && postsRes.value.data ? postsRes.value.data : [];
  const commentsRows = commentsRes.status === 'fulfilled' && commentsRes.value.data ? commentsRes.value.data : [];
  const storiesRows = storiesRes.status === 'fulfilled' && storiesRes.value.data ? storiesRes.value.data : [];
  const streamsRows = streamsRes.status === 'fulfilled' && streamsRes.value.data ? streamsRes.value.data : [];
  const productsRows = productsRes.status === 'fulfilled' && productsRes.value.data ? productsRes.value.data : [];
  const pagesRows = pagesRes.status === 'fulfilled' && pagesRes.value.data ? pagesRes.value.data : [];
  const groupsRows = groupsRes.status === 'fulfilled' && groupsRes.value.data ? groupsRes.value.data : [];
  const configRow = configRes.status === 'fulfilled' ? configRes.value.data : null;

  const commentsMap: Record<string, PostComment[]> = {};
  for (const row of commentsRows) {
    const mapped: PostComment = {
      id: String(row.id),
      postId: String(row.post_id),
      userId: String(row.user_id),
      userName: String(row.author_username || 'Creator'),
      userAvatar: DEFAULT_AVATAR,
      text: String(row.text || ''),
      likesCount: Number(row.likes_count || 0),
      createdAt: formatRelativeTime(row.created_at),
    };
    if (!commentsMap[mapped.postId]) {
      commentsMap[mapped.postId] = [];
    }
    commentsMap[mapped.postId].push(mapped);
  }

  const posts: Post[] = postsRows.map((row) => {
    const primaryMedia = sanitizeMediaUrl(
      row.media_type === 'VIDEO'
        ? row.video_url || row.video_data || row.image_url || row.image_data
        : row.image_url || row.image_data,
      DEFAULT_POST_IMAGE
    );
    const extras = Array.isArray(row.extra_image_urls)
      ? row.extra_image_urls.map((u: string) => sanitizeMediaUrl(u, '')).filter(Boolean)
      : [];
    const mediaUrls = [primaryMedia, ...extras];
    const handle = String(row.author_username || 'momi');
    return {
      id: String(row.id),
      userId: String(row.user_id),
      userName: String(row.author_display_name || handle),
      userHandle: handle.startsWith('@') ? handle : `@${handle}`,
      userAvatar: DEFAULT_AVATAR,
      verified: Boolean(row.author_verified),
      type: row.is_reel ? 'clip' : 'post',
      mediaUrls,
      mediaType:
        row.media_type === 'VIDEO'
          ? 'video'
          : mediaUrls.length > 1
            ? 'carousel'
            : 'image',
      caption: String(row.caption || ''),
      hashtags: Array.isArray(row.hashtags) ? row.hashtags.map(String) : [],
      mentions: Array.isArray(row.tagged_usernames) ? row.tagged_usernames.map(String) : [],
      location: row.location ? String(row.location) : undefined,
      communityId: row.page_id ? String(row.page_id) : row.group_id ? String(row.group_id) : undefined,
      communityName: row.community_name ? String(row.community_name) : undefined,
      likesCount: Number(row.likes_count || 0),
      viewsCount: Number(row.views_count || 0),
      commentsCount: Number(row.comments_count || (commentsMap[String(row.id)]?.length ?? 0)),
      sharesCount: 0,
      isLiked: false,
      isSaved: false,
      isBoosted: Boolean(row.is_boosted),
      filterBadge: row.filter_tag && row.filter_tag !== 'NONE' ? String(row.filter_tag) : undefined,
      musicTrack: row.audio_title ? String(row.audio_title) : undefined,
      createdAt: formatRelativeTime(row.created_at),
    };
  });

  const stories: Story[] = storiesRows.map((row) => ({
    id: String(row.id),
    userId: String(row.user_id),
    userName: String(row.username || 'Creator'),
    userAvatar: DEFAULT_AVATAR,
    mediaUrl: sanitizeMediaUrl(row.image_url || row.image_data || row.video_url, DEFAULT_POST_IMAGE),
    mediaType: row.media_type === 'VIDEO' ? 'video' : 'image',
    caption: row.caption ? String(row.caption) : undefined,
    createdAt: formatRelativeTime(row.created_at),
    expiresAt: '24h',
    viewed: false,
  }));

  const liveStreams: LiveStream[] = streamsRows.map((row) => ({
    id: String(row.id),
    hostId: String(row.user_id),
    hostName: String(row.display_name || row.username || 'Host'),
    hostAvatar: DEFAULT_AVATAR,
    title: String(row.title || 'Live on MomiGram'),
    viewerCount: Number(row.viewer_count || 0),
    category: String(row.category || 'Live'),
    isLive: Boolean(row.is_live),
    thumbnailUrl: DEFAULT_POST_IMAGE,
    giftsReceived: Number(row.gifts_credits || 0),
  }));

  const products: MarketplaceProduct[] = productsRows.map((row) => {
    const priceUsd = Number(row.price_usd || 10);
    const pricePkr = Math.max(100, Math.round(priceUsd * 280));
    const extras = Array.isArray(row.extra_image_urls)
      ? row.extra_image_urls.map((u: string) => sanitizeMediaUrl(u, '')).filter(Boolean)
      : [];
    return {
      id: String(row.id),
      merchantId: String(row.seller_uid),
      merchantName: String(row.store_name || row.seller_username || 'MomiGram Merchant'),
      title: String(row.title || ''),
      description: String(row.description || ''),
      pricePkr,
      priceCredits: Math.max(10, Math.round(priceUsd * 50)),
      images: [sanitizeMediaUrl(row.image_url || row.image_data, DEFAULT_POST_IMAGE), ...extras],
      category: String(row.category || 'Collectibles'),
      stock: Number(row.stock_count || 1),
      freeShipping: Boolean(row.free_shipping),
      rating: 4.8,
      discountBadge: Number(row.discount_percent || 0) > 0 ? `${row.discount_percent}% OFF` : undefined,
    };
  });

  const communities: CommunityPageOrGroup[] = [
    ...pagesRows.map((p) => ({
      id: `page:${p.id}`,
      name: String(p.name || 'Creator Page'),
      handle: String(p.handle || p.owner_username || '@page'),
      type: 'page' as const,
      avatar: sanitizeMediaUrl(p.avatar_url, DEFAULT_AVATAR),
      banner: DEFAULT_BANNER_IMAGE,
      description: String(p.bio || ''),
      membersCount: Number(p.followers_count || 0),
      isJoined: false,
      category: String(p.category || 'Creator'),
    })),
    ...groupsRows.map((g) => ({
      id: `group:${g.id}`,
      name: String(g.name || 'Community Group'),
      handle: `@${String(g.owner_username || 'community').replace(/^@+/, '')}`,
      type: 'group' as const,
      avatar: DEFAULT_AVATAR,
      banner: DEFAULT_BANNER_IMAGE,
      description: String(g.description || ''),
      membersCount: Number(g.members_count || 1),
      isJoined: false,
      category: String(g.category || 'Community'),
    })),
  ];

  return {
    posts,
    commentsMap,
    stories,
    liveStreams,
    products,
    communities,
    adMobEnabled: configRow ? Boolean(configRow.admob_enabled) : true,
    startIoEnabled: configRow ? Boolean(configRow.start_io_enabled) : true,
  };
}

export interface UserScopedSnapshot {
  likedPostIds: Set<string>;
  savedPostIds: Set<string>;
  joinedCommunityIds: Set<string>;
  threads: ChatThread[];
  messagesMap: Record<string, ChatMessage[]>;
  notifications: NotificationItem[];
  orders: MarketOrder[];
  transactions: CreditTransaction[];
  reports: ContentReport[];
}

export async function fetchUserScopedSnapshot(
  client: SupabaseClient,
  uid: string,
  isAdmin: boolean
): Promise<UserScopedSnapshot> {
  const [
    interactionsRes,
    pageFollowsRes,
    groupMembersRes,
    threadsRes,
    notificationsRes,
    ordersRes,
    txRes,
    reportsRes,
  ] = await Promise.allSettled([
    client.from('user_interactions').select('target_type,target_id').eq('user_id', uid),
    client.from('page_follows').select('page_id').eq('user_id', uid),
    client.from('group_members').select('group_id').eq('user_id', uid),
    client.from('threads').select('*').contains('participant_uids', [uid]).order('updated_at', { ascending: false }),
    client.from('notifications').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(50),
    client.from('market_orders').select('*').eq('buyer_uid', uid).order('created_at', { ascending: false }).limit(30),
    isAdmin
      ? client.from('credit_transactions').select('*').order('created_at', { ascending: false }).limit(60)
      : Promise.all([
          client
            .from('credit_transactions')
            .select('*')
            .eq('sender_uid', uid)
            .order('created_at', { ascending: false })
            .limit(40),
          client
            .from('credit_transactions')
            .select('*')
            .eq('recipient_uid', uid)
            .order('created_at', { ascending: false })
            .limit(40),
        ]).then(([sentRes, recvRes]) => {
          const seen = new Set<string>();
          const merged = [...(sentRes.data || []), ...(recvRes.data || [])].filter((row) => {
            const key = String(row.tx_id);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          merged.sort((a, b) => Date.parse(String(b.created_at || '')) - Date.parse(String(a.created_at || '')));
          return { data: merged.slice(0, 50), error: sentRes.error || recvRes.error };
        }),
    isAdmin
      ? client.from('content_reports').select('*').order('created_at', { ascending: false }).limit(50)
      : client.from('content_reports').select('*').eq('reporter_uid', uid).order('created_at', { ascending: false }).limit(20),
  ]);

  const likedPostIds = new Set<string>();
  const savedPostIds = new Set<string>();
  const joinedCommunityIds = new Set<string>();

  if (interactionsRes.status === 'fulfilled' && interactionsRes.value.data) {
    for (const item of interactionsRes.value.data) {
      if (item.target_type === 'LIKED_POST') likedPostIds.add(String(item.target_id));
      if (item.target_type === 'BOOKMARK') savedPostIds.add(String(item.target_id));
    }
  }
  if (pageFollowsRes.status === 'fulfilled' && pageFollowsRes.value.data) {
    for (const pf of pageFollowsRes.value.data) joinedCommunityIds.add(`page:${pf.page_id}`);
  }
  if (groupMembersRes.status === 'fulfilled' && groupMembersRes.value.data) {
    for (const gm of groupMembersRes.value.data) joinedCommunityIds.add(`group:${gm.group_id}`);
  }

  const threadRows = threadsRes.status === 'fulfilled' && threadsRes.value.data ? threadsRes.value.data : [];
  const threads: ChatThread[] = threadRows.map((t) => {
    const isUserA = t.user_a_id === uid;
    return {
      id: String(t.id),
      participant: {
        id: String(isUserA ? t.user_b_id : t.user_a_id),
        name: String(isUserA ? t.user_b_display_name : t.user_a_display_name),
        avatar: DEFAULT_AVATAR,
        online: Boolean(t.is_online),
      },
      lastMessage: String(t.last_message || ''),
      updatedAt: formatRelativeTime(t.updated_at),
      unreadCount: t.unread_uid === uid ? Number(t.unread_count || 0) : 0,
    };
  });

  const messagesMap: Record<string, ChatMessage[]> = {};
  if (threads.length > 0) {
    const threadIds = threads.map((t) => t.id);
    const { data: msgRows } = await client
      .from('chat_messages')
      .select('*')
      .in('thread_id', threadIds)
      .order('created_at', { ascending: true })
      .limit(300);

    if (msgRows) {
      for (const m of msgRows) {
        const msg: ChatMessage = {
          id: String(m.id),
          threadId: String(m.thread_id),
          senderId: String(m.sender_uid),
          text: String(m.text || ''),
          mediaUrl: m.media_url ? sanitizeMediaUrl(m.media_url, '') : undefined,
          type:
            m.message_type === 'IMAGE'
              ? 'image'
              : m.message_type === 'VIDEO'
                ? 'video'
                : m.message_type === 'AUDIO'
                  ? 'audio'
                  : 'text',
          createdAt: formatRelativeTime(m.created_at),
        };
        if (!messagesMap[msg.threadId]) messagesMap[msg.threadId] = [];
        messagesMap[msg.threadId].push(msg);
      }
    }
  }

  const notificationsRows =
    notificationsRes.status === 'fulfilled' && notificationsRes.value.data ? notificationsRes.value.data : [];
  const notifications: NotificationItem[] = notificationsRows.map((n) => ({
    id: String(n.id),
    userId: String(n.user_id),
    actorName: String(n.actor_username || 'MomiGram'),
    actorAvatar: DEFAULT_AVATAR,
    type: n.is_follow_action ? 'follow' : 'system',
    title: String(n.actor_username || 'Activity'),
    body: String(n.message || ''),
    createdAt: formatRelativeTime(n.created_at),
    read: !n.is_unread,
  }));

  const ordersRows = ordersRes.status === 'fulfilled' && ordersRes.value.data ? ordersRes.value.data : [];
  const orders: MarketOrder[] = ordersRows.map((o) => ({
    id: String(o.id),
    productId: String(o.product_id),
    productTitle: String(o.product_title),
    productImage: sanitizeMediaUrl(o.product_image_data, DEFAULT_POST_IMAGE),
    buyerId: String(o.buyer_uid),
    shippingAddress: String(o.shipping_address),
    totalPkr: Math.round(Number(o.price_usd || 0) * 280),
    status:
      o.status === 'DELIVERED'
        ? 'delivered'
        : o.status === 'SHIPPED'
          ? 'shipping'
          : 'pending',
    createdAt: formatRelativeTime(o.created_at),
  }));

  const txRows = txRes.status === 'fulfilled' && txRes.value.data ? txRes.value.data : [];
  const transactions: CreditTransaction[] = txRows.map((tx) => {
    let mappedType: CreditTransaction['type'] = 'purchase_instant';
    if (tx.payment_method === 'PKR_TRANSFER') {
      const refLower = String(tx.payment_ref || '').toLowerCase();
      if (refLower.startsWith('easypaisa')) mappedType = 'pkr_easypaisa';
      else if (refLower.startsWith('bank')) mappedType = 'pkr_bank';
      else mappedType = 'pkr_jazzcash';
    } else if (tx.type === 'GIFT') {
      mappedType = tx.sender_uid === uid ? 'gift_sent' : 'gift_received';
    } else if (tx.type === 'POST_BOOST') {
      mappedType = 'boost_spend';
    } else if (tx.type === 'ARCADE_WIN') {
      mappedType = 'game_reward';
    }

    return {
      id: String(tx.tx_id),
      userId: String(tx.sender_uid),
      type: mappedType,
      amountCredits: Number(tx.credits_amount || 0),
      amountPkr: Number(tx.price_pkr || 0),
      status:
        tx.status === 'PENDING'
          ? 'pending'
          : tx.status === 'REJECTED'
            ? 'rejected'
            : 'completed',
      tid: tx.payment_ref ? String(tx.payment_ref) : undefined,
      createdAt: formatRelativeTime(tx.created_at),
    };
  });

  const reportRows = reportsRes.status === 'fulfilled' && reportsRes.value.data ? reportsRes.value.data : [];
  const reports: ContentReport[] = reportRows.map((r) => ({
    id: String(r.id),
    targetId: String(r.target_id),
    targetType:
      r.target_type === 'PRODUCT'
        ? 'product'
        : r.target_type === 'COMMENT'
          ? 'comment'
          : r.target_type === 'USER'
            ? 'user'
            : 'post',
    reporterId: String(r.reporter_uid),
    reason:
      r.category === 'VIOLENCE_GRAPHIC' ||
      r.category === 'SEXUAL_NUDITY' ||
      r.category === 'MARKETPLACE_SAFETY'
        ? r.category
        : 'HARASSMENT_SPAM',
    notes: String(r.reason_detail || ''),
    status:
      r.status === 'REMOVED'
        ? 'resolved_removed'
        : r.status === 'DISMISSED'
          ? 'dismissed'
          : 'pending',
    createdAt: formatRelativeTime(r.created_at),
  }));

  return {
    likedPostIds,
    savedPostIds,
    joinedCommunityIds,
    threads,
    messagesMap,
    notifications,
    orders,
    transactions,
    reports,
  };
}

export async function insertPostToSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  postData: Partial<Post>
): Promise<{ id: string } | null> {
  const cleanHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const primaryImage = sanitizeMediaUrl(postData.mediaUrls?.[0], DEFAULT_POST_IMAGE);
  const { data, error } = await client
    .from('posts')
    .insert({
      user_id: uid,
      author_username: cleanHandle,
      author_display_name: profile.name.slice(0, 80) || 'MomiGram Creator',
      author_verified: profile.verified,
      location: (postData.location || 'Pakistan').slice(0, 120),
      image_url: primaryImage,
      extra_image_urls: (postData.mediaUrls || []).slice(1).map((u) => sanitizeMediaUrl(u, '')).filter(Boolean),
      media_type: postData.mediaType === 'video' ? 'VIDEO' : 'IMAGE',
      video_url: postData.mediaType === 'video' ? primaryImage : null,
      caption: (postData.caption || '').slice(0, 1000),
      hashtags: (postData.hashtags || []).slice(0, 15),
      tagged_usernames: (postData.mentions || []).slice(0, 15),
      is_reel: postData.type === 'clip',
      audio_title: (postData.musicTrack || '').slice(0, 120),
      community_name: (postData.communityName || '').slice(0, 80),
      is_boosted: false,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data ? { id: String(data.id) } : null;
}

export async function deletePostFromSupabase(client: SupabaseClient, postId: string): Promise<void> {
  const { error } = await client.from('posts').delete().eq('id', postId);
  if (error) throw new Error(error.message);
}

export async function toggleInteractionInSupabase(
  client: SupabaseClient,
  uid: string,
  targetType: 'LIKED_POST' | 'BOOKMARK',
  targetId: string,
  active: boolean,
  nextLikesCount?: number
): Promise<void> {
  if (active) {
    await client.from('user_interactions').upsert(
      { user_id: uid, target_type: targetType, target_id: targetId },
      { onConflict: 'user_id,target_type,target_id' }
    );
  } else {
    await client
      .from('user_interactions')
      .delete()
      .eq('user_id', uid)
      .eq('target_type', targetType)
      .eq('target_id', targetId);
  }

  if (targetType === 'LIKED_POST' && typeof nextLikesCount === 'number') {
    await client.from('posts').update({ likes_count: Math.max(0, nextLikesCount) }).eq('id', targetId);
  }
}

export async function insertCommentToSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  postId: string,
  text: string,
  nextCommentsCount: number
): Promise<string | null> {
  const cleanText = text.trim().slice(0, 500);
  if (!cleanText) return null;

  const cleanHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const { data, error } = await client
    .from('comments')
    .insert({
      post_id: postId,
      user_id: uid,
      author_username: cleanHandle,
      text: cleanText,
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  await client.from('posts').update({ comments_count: Math.max(0, nextCommentsCount) }).eq('id', postId);
  return data ? String(data.id) : null;
}

export async function deleteCommentFromSupabase(
  client: SupabaseClient,
  commentId: string,
  postId: string,
  nextCommentsCount: number
): Promise<void> {
  const { error } = await client.from('comments').delete().eq('id', commentId);
  if (error) throw new Error(error.message);
  await client.from('posts').update({ comments_count: Math.max(0, nextCommentsCount) }).eq('id', postId);
}

export async function createOrFindThreadInSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  participant: { id: string; name: string; avatar: string }
): Promise<string> {
  const { data: existing } = await client
    .from('threads')
    .select('id')
    .contains('participant_uids', [uid, participant.id])
    .limit(1)
    .maybeSingle();

  if (existing?.id) return String(existing.id);

  const myHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const otherHandle = sanitizeUsername(participant.name, participant.id);

  const { data, error } = await client
    .from('threads')
    .insert({
      participant_uids: [uid, participant.id],
      user_a_id: uid,
      user_a_username: myHandle,
      user_a_display_name: profile.name.slice(0, 80) || myHandle,
      user_b_id: participant.id,
      user_b_username: otherHandle,
      user_b_display_name: participant.name.slice(0, 80) || otherHandle,
      last_message: 'Started conversation',
      last_sender_uid: uid,
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return String(data.id);
}

export async function sendMessageToSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  thread: ChatThread,
  text: string,
  type: ChatMessage['type']
): Promise<string | null> {
  const cleanText = text.trim().slice(0, 1000);
  if (!cleanText) return null;

  const participantUids = [uid, thread.participant.id];
  const senderHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const messageType =
    type === 'image' ? 'IMAGE' : type === 'video' ? 'VIDEO' : type === 'audio' ? 'AUDIO' : 'TEXT';

  const { data, error } = await client
    .from('chat_messages')
    .insert({
      thread_id: thread.id,
      participant_uids: participantUids,
      sender_uid: uid,
      sender_username: senderHandle,
      text: cleanText,
      message_type: messageType,
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);

  await client
    .from('threads')
    .update({
      last_message: cleanText.slice(0, 500),
      last_sender_uid: uid,
      unread_uid: thread.participant.id,
    })
    .eq('id', thread.id);

  return data ? String(data.id) : null;
}

export async function insertPkrTransferToSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  method: 'jazzcash' | 'easypaisa' | 'bank',
  tid: string,
  amountPkr: number,
  credits: number
): Promise<string> {
  const cleanTid = tid.trim().slice(0, 120);
  if (!cleanTid) throw new Error('Transaction reference is required');
  if (amountPkr <= 0 || credits <= 0) throw new Error('Invalid amount');

  const senderHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const { data, error } = await client
    .from('credit_transactions')
    .insert({
      type: 'TOP_UP',
      sender_uid: uid,
      sender_username: senderHandle,
      recipient_uid: uid,
      recipient_username: senderHandle,
      credits_amount: Math.round(credits),
      price_usd: Number((amountPkr / 280).toFixed(2)),
      price_pkr: Math.round(amountPkr),
      payment_method: 'PKR_TRANSFER',
      payment_ref: `${method}:${cleanTid}`,
      recipient_claimed: false,
      status: 'PENDING',
    })
    .select('tx_id')
    .single();

  if (error) throw new Error(error.message);
  return String(data.tx_id);
}

export async function resolvePkrTransferInSupabase(
  client: SupabaseClient,
  tx: CreditTransaction,
  approve: boolean
): Promise<void> {
  const nextStatus = approve ? 'COMPLETED' : 'REJECTED';
  const { error } = await client
    .from('credit_transactions')
    .update({ status: nextStatus, recipient_claimed: approve })
    .eq('tx_id', tx.id);

  if (error) throw new Error(error.message);

  if (approve && tx.amountCredits > 0) {
    const { data: wallet } = await client
      .from('wallets')
      .select('balance, total_purchased')
      .eq('user_id', tx.userId)
      .maybeSingle();

    const currentBalance = Number(wallet?.balance || 0);
    const currentPurchased = Number(wallet?.total_purchased || 0);

    await client.from('wallets').upsert(
      {
        user_id: tx.userId,
        balance: currentBalance + tx.amountCredits,
        total_purchased: currentPurchased + tx.amountCredits,
        last_tx_id: tx.id,
      },
      { onConflict: 'user_id' }
    );
  }
}

export async function insertMarketOrderToSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  product: MarketplaceProduct,
  shippingAddress: string
): Promise<string> {
  const cleanAddress = shippingAddress.trim().slice(0, 300);
  if (!cleanAddress) throw new Error('Shipping address is required');
  if (product.merchantId === uid) throw new Error('You cannot order your own product');

  const buyerHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const { data, error } = await client
    .from('market_orders')
    .insert({
      buyer_uid: uid,
      buyer_username: buyerHandle,
      seller_uid: product.merchantId,
      seller_store_name: product.merchantName.slice(0, 80),
      product_id: product.id,
      product_title: product.title.slice(0, 120),
      product_image_data: sanitizeMediaUrl(product.images[0], DEFAULT_POST_IMAGE),
      price_usd: Number((product.pricePkr / 280).toFixed(2)),
      shipping_address: cleanAddress,
      status: 'PLACED',
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return String(data.id);
}

export async function insertReportToSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  targetId: string,
  targetType: ContentReport['targetType'],
  category: ContentReport['reason'],
  notes: string
): Promise<string> {
  const dbTargetType =
    targetType === 'product'
      ? 'PRODUCT'
      : targetType === 'comment'
        ? 'COMMENT'
        : targetType === 'user'
          ? 'USER'
          : 'POST';

  const reporterHandle = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  const { data, error } = await client
    .from('content_reports')
    .insert({
      reporter_uid: uid,
      reporter_username: reporterHandle,
      target_type: dbTargetType,
      target_id: targetId,
      category,
      reason_detail: notes.trim().slice(0, 400),
      status: 'OPEN',
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return String(data.id);
}

export async function resolveReportInSupabase(
  client: SupabaseClient,
  reportId: string,
  action: 'remove' | 'dismiss',
  reviewerUid: string,
  reviewerHandle: string
): Promise<void> {
  const { error } = await client
    .from('content_reports')
    .update({
      status: action === 'remove' ? 'REMOVED' : 'DISMISSED',
      reviewed_by_uid: reviewerUid,
      reviewed_by_username: reviewerHandle.replace(/^@+/, '').slice(0, 50),
      reviewed_by_role: 'ADMIN',
    })
    .eq('id', reportId);

  if (error) throw new Error(error.message);
}

export async function toggleCommunityMembershipInSupabase(
  client: SupabaseClient,
  uid: string,
  profile: UserProfile,
  community: CommunityPageOrGroup,
  join: boolean
): Promise<void> {
  const username = profile.handle.replace(/^@+/, '').slice(0, 50) || 'momi';
  if (community.id.startsWith('page:')) {
    const pageId = community.id.slice(5);
    const followId = `${pageId}_${uid}`;
    if (join) {
      await client
        .from('page_follows')
        .upsert({ id: followId, page_id: pageId, user_id: uid, username }, { onConflict: 'id' });
    } else {
      await client.from('page_follows').delete().eq('id', followId);
    }
    await client
      .from('pages')
      .update({ followers_count: Math.max(0, community.membersCount + (join ? 1 : -1)) })
      .eq('id', pageId);
  } else if (community.id.startsWith('group:')) {
    const groupId = community.id.slice(6);
    const memberId = `${groupId}_${uid}`;
    if (join) {
      await client
        .from('group_members')
        .upsert({ id: memberId, group_id: groupId, user_id: uid, username }, { onConflict: 'id' });
    } else {
      await client.from('group_members').delete().eq('id', memberId);
    }
    await client
      .from('groups')
      .update({ members_count: Math.max(0, community.membersCount + (join ? 1 : -1)) })
      .eq('id', groupId);
  }
}

export async function updateProfileInSupabase(
  client: SupabaseClient,
  uid: string,
  updates: { name: string; handle: string; bio: string }
): Promise<void> {
  const cleanName = updates.name.trim().slice(0, 80);
  const cleanHandle = sanitizeUsername(updates.handle, uid);
  const cleanBio = updates.bio.trim().slice(0, 300);
  if (!cleanName) throw new Error('Display name cannot be empty');

  const { error } = await client
    .from('profiles')
    .update({
      display_name: cleanName,
      username: cleanHandle,
      bio: cleanBio,
    })
    .eq('user_id', uid);

  if (error) throw new Error(error.message);
}

export async function updateAppConfigInSupabase(
  client: SupabaseClient,
  updates: { admob_enabled?: boolean; start_io_enabled?: boolean }
): Promise<void> {
  await client.from('app_config').update(updates).eq('id', 'monetization');
}
