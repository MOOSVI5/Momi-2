import { UserProfile, Post, Story, LiveStream, ChatThread, ChatMessage, NotificationItem, CommunityPageOrGroup, MarketplaceProduct, GameRoom, CreditTransaction, ContentReport } from '../types/momi';

export const CURRENT_USER: UserProfile = {
  id: 'usr_me_101',
  name: 'Zayn Malik',
  handle: '@zayn_official',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  bio: 'Creator & Gamer • Building Momi Studio 🚀 #MomiCreator #Lahore',
  verified: true,
  tier: 'Creator Pro',
  role: 'ADMIN',
  followersCount: 142500,
  followingCount: 380,
  walletBalance: 2450,
  pkrBalance: 12500,
  isMerchant: true,
};

export const INITIAL_STORIES: Story[] = [
  {
    id: 'story_1',
    userId: 'usr_2',
    userName: 'Ayesha Khan',
    userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    caption: 'Sunset vibes at Badshahi Mosque 🕌✨',
    createdAt: '2 hours ago',
    expiresAt: '22 hours left',
    viewed: false,
  },
  {
    id: 'story_2',
    userId: 'usr_3',
    userName: 'Bilal Ahmed',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    caption: 'Epic 8-Ball pool tournament tonight! 🎱🔥',
    createdAt: '4 hours ago',
    expiresAt: '20 hours left',
    viewed: false,
  },
  {
    id: 'story_3',
    userId: 'usr_4',
    userName: 'Zara Siddiqui',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    mediaType: 'canvas',
    caption: 'New fashion drop live in Momi Marketplace! 🛍️👗',
    createdAt: '6 hours ago',
    expiresAt: '18 hours left',
    viewed: true,
  },
];

export const INITIAL_LIVE_STREAMS: LiveStream[] = [
  {
    id: 'live_1',
    hostId: 'usr_5',
    hostName: 'Hamza Gaming Live',
    hostAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    title: 'Playing High Stakes Ludo with Subscribers! 🎲🏆',
    viewerCount: 3420,
    category: 'Arcade',
    isLive: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1612287233002-b1d1e6727c1d?auto=format&fit=crop&w=600&q=80',
    giftsReceived: 1850,
  },
  {
    id: 'live_2',
    hostId: 'usr_6',
    hostName: 'Fatima Beats',
    hostAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    title: 'Q&A + Acoustic Jam Session 🎸🎤',
    viewerCount: 1290,
    category: 'Music',
    isLive: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    giftsReceived: 920,
  },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_1',
    userId: 'usr_2',
    userName: 'Ayesha Khan',
    userHandle: '@ayesha_travels',
    userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    verified: true,
    type: 'post',
    mediaUrls: [
      'https://images.unsplash.com/photo-1589182337358-2fabedd73f9d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=1000&q=80'
    ],
    mediaType: 'carousel',
    caption: 'Exploring the breathtaking northern valleys of Pakistan! Nothing beats this serene weather. 🏔️✨ #TravelPakistan #NorthernLights #MomiWanderlust',
    hashtags: ['#TravelPakistan', '#NorthernLights', '#MomiWanderlust'],
    mentions: ['@zayn_official'],
    location: 'Hunza Valley, Gilgit-Baltistan',
    communityName: 'Pakistan Explorers Hub',
    likesCount: 1420,
    viewsCount: 28900,
    commentsCount: 84,
    sharesCount: 310,
    isLiked: true,
    isSaved: false,
    isBoosted: true,
    filterBadge: 'Cinematic Gold',
    musicTrack: 'Atif Aslam - Tajdar-e-Haram (Lo-Fi)',
    createdAt: '3 hours ago',
    chapters: [
      { timestamp: '00:00', title: 'Intro to Passu Cones' },
      { timestamp: '01:15', title: 'Local Tea & Hospitality' },
      { timestamp: '03:40', title: 'Sunset Drone Shot' }
    ]
  },
  {
    id: 'post_2',
    userId: 'usr_3',
    userName: 'Bilal Ahmed',
    userHandle: '@bilal_8ball',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    verified: false,
    type: 'clip',
    mediaUrls: ['https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1000&q=80'],
    mediaType: 'video',
    caption: 'Incredible 8-Ball bank shot under pressure! Who wants a challenge in Momi Arcade? 🎱🔥 #8BallPool #MomiGaming #TrickShot',
    hashtags: ['#8BallPool', '#MomiGaming', '#TrickShot'],
    mentions: [],
    location: 'Lahore Arena',
    likesCount: 890,
    viewsCount: 15400,
    commentsCount: 42,
    sharesCount: 95,
    isLiked: false,
    isSaved: true,
    filterBadge: 'Cyber Neon',
    musicTrack: 'Synthwave Arcade Theme',
    createdAt: '5 hours ago',
  },
  {
    id: 'post_3',
    userId: 'usr_4',
    userName: 'Zara Siddiqui',
    userHandle: '@zara_couture',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    verified: true,
    type: 'marketplace',
    mediaUrls: ['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80'],
    mediaType: 'image',
    caption: 'Handcrafted embroidered festive collection now available in Momi Marketplace with free delivery across Pakistan! 🛍️👗 #Fashion #MomiShop #Handmade',
    hashtags: ['#Fashion', '#MomiShop', '#Handmade'],
    mentions: [],
    location: 'Karachi, Pakistan',
    communityName: 'Momi Fashion District',
    likesCount: 3210,
    viewsCount: 48000,
    commentsCount: 156,
    sharesCount: 820,
    isLiked: true,
    isSaved: true,
    isBoosted: false,
    filterBadge: 'Vogue Soft',
    createdAt: '1 day ago',
  }
];

export const INITIAL_COMMENTS = {
  'post_1': [
    {
      id: 'c_1',
      postId: 'post_1',
      userId: 'usr_3',
      userName: 'Bilal Ahmed',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      text: 'Absolute masterpiece of a shot! Take me with you next time 🏔️',
      likesCount: 12,
      createdAt: '2 hours ago',
      isLiked: true,
    },
    {
      id: 'c_2',
      postId: 'post_1',
      userId: 'usr_5',
      userName: 'Hamza Gaming Live',
      userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      text: 'Stunning colors! What camera filter did you use?',
      likesCount: 5,
      createdAt: '1 hour ago',
    }
  ]
};

export const INITIAL_COMMUNITIES: CommunityPageOrGroup[] = [
  {
    id: 'comm_1',
    name: 'Pakistan Explorers Hub',
    handle: '@pk_explorers',
    type: 'group',
    avatar: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    description: 'The ultimate community for travel enthusiasts, hikers, and landscape photographers across Pakistan.',
    membersCount: 45200,
    isJoined: true,
    category: 'Travel',
  },
  {
    id: 'comm_2',
    name: 'Momi Arcade Champions',
    handle: '@momi_arcade',
    type: 'group',
    avatar: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=300&q=80',
    banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
    description: 'Compete in daily Ludo and 8-Ball pool tournaments to win massive credit rewards and cash prizes!',
    membersCount: 89000,
    isJoined: true,
    category: 'Gaming',
  },
  {
    id: 'comm_3',
    name: 'Zara Couture Official',
    handle: '@zara_couture_page',
    type: 'page',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    banner: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    description: 'Official verified page for Zara Couture designer wear. Shop exclusive luxury collections.',
    membersCount: 124000,
    isJoined: false,
    category: 'Fashion & Brand',
  }
];

export const INITIAL_MARKETPLACE_PRODUCTS: MarketplaceProduct[] = [
  {
    id: 'prod_1',
    merchantId: 'usr_4',
    merchantName: 'Zara Couture',
    title: 'Embroidered Silk Luxury Suit 3-Piece',
    description: 'Premium unstitched raw silk shirt with zari embroidery and organza dupatta. Perfect for festive gatherings.',
    pricePkr: 14500,
    priceCredits: 2900,
    images: ['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80'],
    category: 'Women Fashion',
    stock: 25,
    freeShipping: true,
    rating: 4.9,
    discountBadge: '20% OFF',
  },
  {
    id: 'prod_2',
    merchantId: 'usr_me_101',
    merchantName: 'Zayn Malik Store',
    title: 'Momi Pro Wireless Gaming Earbuds',
    description: 'Ultra-low latency Bluetooth 5.3 earbuds with ANC, 40h playback time, and RGB charging case.',
    pricePkr: 5999,
    priceCredits: 1200,
    images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80'],
    category: 'Electronics',
    stock: 50,
    freeShipping: true,
    rating: 4.8,
    discountBadge: 'Best Seller',
  },
  {
    id: 'prod_3',
    merchantId: 'usr_3',
    merchantName: 'Bilal Arcade Gear',
    title: 'Professional Cue Stick Carbon Fiber 8-Ball',
    description: 'Balanced low-deflection carbon fiber cue stick with professional grip and leather tip.',
    pricePkr: 18500,
    priceCredits: 3700,
    images: ['https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80'],
    category: 'Sports & Gaming',
    stock: 12,
    freeShipping: false,
    rating: 4.7,
  }
];

export const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread_1',
    participant: {
      id: 'usr_2',
      name: 'Ayesha Khan',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
      online: true,
    },
    lastMessage: 'Let us play a game of Ludo right now! 🎲',
    updatedAt: '10 mins ago',
    unreadCount: 2,
  },
  {
    id: 'thread_2',
    participant: {
      id: 'usr_3',
      name: 'Bilal Ahmed',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      online: false,
    },
    lastMessage: 'Sent you 500 PKR via EasyPaisa TID #983214',
    updatedAt: '1 hour ago',
    unreadCount: 0,
  }
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'thread_1': [
    {
      id: 'm_1',
      threadId: 'thread_1',
      senderId: 'usr_2',
      text: 'Hey Zayn! Loved your latest post about Lahore tech scene.',
      type: 'text',
      createdAt: '15 mins ago',
    },
    {
      id: 'm_2',
      threadId: 'thread_1',
      senderId: 'usr_2',
      text: 'Let us play a game of Ludo right now! 🎲',
      type: 'game_invite',
      gameInvite: {
        game: 'ludo',
        roomCode: 'MOMI99',
        stakedCredits: 100,
      },
      createdAt: '10 mins ago',
    }
  ]
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    userId: 'usr_me_101',
    actorName: 'Ayesha Khan',
    actorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    type: 'like',
    title: 'New Like',
    body: 'Ayesha Khan liked your post about Momi Creator Studio.',
    createdAt: '10m ago',
    read: false,
  },
  {
    id: 'notif_2',
    userId: 'usr_me_101',
    actorName: 'Bilal Ahmed',
    actorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    type: 'gift',
    title: 'Virtual Gift Received!',
    body: 'Bilal Ahmed sent you 500 Credits (Golden Trophy) on your live stream!',
    createdAt: '1h ago',
    read: false,
  },
  {
    id: 'notif_3',
    userId: 'usr_me_101',
    actorName: 'System Admin',
    actorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80',
    type: 'system',
    title: 'PKR Transfer Approved',
    body: 'Your JazzCash deposit of 5,000 PKR has been verified and credited to your wallet.',
    createdAt: '3h ago',
    read: true,
  }
];

export const INITIAL_TRANSACTIONS: CreditTransaction[] = [
  {
    id: 'tx_1',
    userId: 'usr_me_101',
    type: 'pkr_jazzcash',
    amountCredits: 2500,
    amountPkr: 5000,
    status: 'approved',
    tid: 'JZ89234102',
    createdAt: '3 hours ago',
  },
  {
    id: 'tx_2',
    userId: 'usr_me_101',
    type: 'purchase_instant',
    amountCredits: 1000,
    amountPkr: 2000,
    status: 'completed',
    createdAt: 'Yesterday',
  }
];

export const INITIAL_REPORTS: ContentReport[] = [
  {
    id: 'rep_1',
    targetId: 'post_fake_99',
    targetType: 'post',
    reporterId: 'usr_3',
    reason: 'MARKETPLACE_SAFETY',
    notes: 'Suspicious counterfeit product claim',
    status: 'pending',
    createdAt: '2 hours ago',
  }
];
