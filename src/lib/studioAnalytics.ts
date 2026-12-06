import type { Post } from '../types/momi';

export type StudioTimeRange = '7d' | '14d' | '30d';

export interface DailyEngagementPoint {
  dateKey: string;
  shortLabel: string;
  fullDate: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
}

export interface EngagementSummary {
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  avgEngagementRate: number;
  viewsDeltaPct: number;
  interactionsDeltaPct: number;
}

export interface StudioChannelSummary {
  id: string;
  name: string;
  handle: string;
  subscribers: number;
  views28d: number;
  likesTotal: number;
  revenuePkr: number;
}

export const STUDIO_CHANNELS: StudioChannelSummary[] = [
  {
    id: 'official',
    name: 'MomiGram Official Creator Hub',
    handle: '@zayn_official',
    subscribers: 142500,
    views28d: 1245800,
    likesTotal: 89450,
    revenuePkr: 48500,
  },
  {
    id: 'vlogs',
    name: 'MomiGram Vlogs & Tech',
    handle: '@zayn_vlogs',
    subscribers: 48200,
    views28d: 450000,
    likesTotal: 31200,
    revenuePkr: 19400,
  },
  {
    id: 'gaming',
    name: 'MomiGram Gaming Live',
    handle: '@zayn_gaming',
    subscribers: 89900,
    views28d: 2100000,
    likesTotal: 118400,
    revenuePkr: 72300,
  },
];

// Deterministic 30-day multi-channel baseline (excluding live feed posts added on top)
const CHANNEL_BASELINE_CURVE: ReadonlyArray<{
  views: number;
  likes: number;
  comments: number;
  shares: number;
}> = [
  { views: 18400, likes: 1120, comments: 148, shares: 210 },
  { views: 19850, likes: 1240, comments: 162, shares: 235 },
  { views: 17900, likes: 1090, comments: 139, shares: 192 },
  { views: 21300, likes: 1380, comments: 178, shares: 268 },
  { views: 24600, likes: 1620, comments: 214, shares: 312 },
  { views: 28900, likes: 1940, comments: 256, shares: 374 },
  { views: 26400, likes: 1710, comments: 229, shares: 325 },
  { views: 22800, likes: 1490, comments: 195, shares: 280 },
  { views: 24100, likes: 1560, comments: 204, shares: 294 },
  { views: 25750, likes: 1685, comments: 221, shares: 318 },
  { views: 23900, likes: 1520, comments: 198, shares: 286 },
  { views: 27400, likes: 1840, comments: 242, shares: 349 },
  { views: 31200, likes: 2130, comments: 279, shares: 412 },
  { views: 29500, likes: 1980, comments: 261, shares: 382 },
  { views: 26800, likes: 1760, comments: 231, shares: 336 },
  { views: 28400, likes: 1890, comments: 248, shares: 364 },
  { views: 30900, likes: 2090, comments: 272, shares: 405 },
  { views: 29100, likes: 1930, comments: 254, shares: 370 },
  { views: 32600, likes: 2240, comments: 298, shares: 438 },
  { views: 35800, likes: 2510, comments: 334, shares: 492 },
  { views: 34200, likes: 2370, comments: 312, shares: 465 },
  { views: 31500, likes: 2160, comments: 286, shares: 422 },
  { views: 33900, likes: 2340, comments: 308, shares: 454 },
  { views: 36400, likes: 2560, comments: 341, shares: 502 },
  { views: 34700, likes: 2410, comments: 319, shares: 471 },
  { views: 38900, likes: 2740, comments: 365, shares: 540 },
  { views: 41600, likes: 2960, comments: 392, shares: 586 },
  { views: 39200, likes: 2780, comments: 368, shares: 548 },
  { views: 42800, likes: 3080, comments: 412, shares: 615 },
  { views: 40500, likes: 2890, comments: 386, shares: 572 },
];

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function resolvePostDaysAgo(createdAt: string, referenceDay: Date, fallbackIndex: number): number {
  const raw = (createdAt || '').trim().toLowerCase();
  if (!raw || raw === 'just now' || raw.includes('min') || raw.includes('hour')) {
    return 0;
  }

  const dayMatch = raw.match(/(\d+)\s*d(?:ay)?s?\s*ago/);
  if (dayMatch) {
    return Math.min(29, Math.max(0, Number(dayMatch[1])));
  }

  const weekMatch = raw.match(/(\d+)\s*w(?:eek)?s?\s*ago/);
  if (weekMatch) {
    return Math.min(29, Math.max(0, Number(weekMatch[1]) * 7));
  }

  const parsed = new Date(createdAt);
  if (!Number.isNaN(parsed.getTime())) {
    const diffDays = Math.round(
      (referenceDay.getTime() - startOfLocalDay(parsed).getTime()) / (1000 * 60 * 60 * 24)
    );
    return Math.min(29, Math.max(0, diffDays));
  }

  return Math.min(6, fallbackIndex);
}

export function buildDailyEngagementSeries(
  posts: Post[],
  totalDays: number = 30,
  referenceDate: Date = new Date()
): DailyEngagementPoint[] {
  const safeDays = Math.min(30, Math.max(7, totalDays));
  const today = startOfLocalDay(referenceDate);

  const buckets = Array.from({ length: safeDays }, (_, idx) => {
    const daysAgo = safeDays - 1 - idx;
    const date = new Date(today);
    date.setDate(today.getDate() - daysAgo);

    const baselineIdx = CHANNEL_BASELINE_CURVE.length - safeDays + idx;
    const base = CHANNEL_BASELINE_CURVE[Math.max(0, baselineIdx)];

    return {
      dateKey: formatDateKey(date),
      shortLabel: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullDate: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      views: base.views,
      likes: base.likes,
      comments: base.comments,
      shares: base.shares,
    };
  });

  posts.forEach((post, idx) => {
    const daysAgo = resolvePostDaysAgo(post.createdAt, today, idx % 5);
    const bucketIdx = safeDays - 1 - Math.min(safeDays - 1, daysAgo);
    const target = buckets[bucketIdx];
    if (!target) return;

    target.views += Math.max(0, post.viewsCount || 0);
    target.likes += Math.max(0, post.likesCount || 0);
    target.comments += Math.max(0, post.commentsCount || 0);
    target.shares += Math.max(0, post.sharesCount || 0);
  });

  return buckets.map((bucket) => {
    const totalInteractions = bucket.likes + bucket.comments + bucket.shares;
    const engagementRate =
      bucket.views > 0 ? Number(((totalInteractions / bucket.views) * 100).toFixed(1)) : 0;

    return {
      ...bucket,
      engagementRate,
    };
  });
}

export function sliceSeriesByRange(
  series30d: DailyEngagementPoint[],
  range: StudioTimeRange
): DailyEngagementPoint[] {
  const count = range === '7d' ? 7 : range === '14d' ? 14 : 30;
  return series30d.slice(-count);
}

export function summarizeEngagementWindow(
  points: DailyEngagementPoint[]
): EngagementSummary {
  if (points.length === 0) {
    return {
      totalViews: 0,
      totalLikes: 0,
      totalComments: 0,
      totalShares: 0,
      avgEngagementRate: 0,
      viewsDeltaPct: 0,
      interactionsDeltaPct: 0,
    };
  }

  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let totalShares = 0;

  for (const pt of points) {
    totalViews += pt.views;
    totalLikes += pt.likes;
    totalComments += pt.comments;
    totalShares += pt.shares;
  }

  const totalInteractions = totalLikes + totalComments + totalShares;
  const avgEngagementRate =
    totalViews > 0 ? Number(((totalInteractions / totalViews) * 100).toFixed(1)) : 0;

  const midpoint = Math.max(1, Math.floor(points.length / 2));
  const earlier = points.slice(0, midpoint);
  const recent = points.slice(midpoint);

  const sumViews = (arr: DailyEngagementPoint[]) =>
    arr.reduce((acc, item) => acc + item.views, 0);
  const sumInteractions = (arr: DailyEngagementPoint[]) =>
    arr.reduce((acc, item) => acc + item.likes + item.comments + item.shares, 0);

  const earlierAvgViews = sumViews(earlier) / Math.max(1, earlier.length);
  const recentAvgViews = sumViews(recent) / Math.max(1, recent.length);
  const viewsDeltaPct =
    earlierAvgViews > 0
      ? Number((((recentAvgViews - earlierAvgViews) / earlierAvgViews) * 100).toFixed(1))
      : 0;

  const earlierAvgInt = sumInteractions(earlier) / Math.max(1, earlier.length);
  const recentAvgInt = sumInteractions(recent) / Math.max(1, recent.length);
  const interactionsDeltaPct =
    earlierAvgInt > 0
      ? Number((((recentAvgInt - earlierAvgInt) / earlierAvgInt) * 100).toFixed(1))
      : 0;

  return {
    totalViews,
    totalLikes,
    totalComments,
    totalShares,
    avgEngagementRate,
    viewsDeltaPct,
    interactionsDeltaPct,
  };
}

export function formatCompactMetric(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return value.toLocaleString();
}
