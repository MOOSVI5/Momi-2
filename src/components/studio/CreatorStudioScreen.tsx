import React, { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  DollarSign,
  Eye,
  Play,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useMomi } from '../../context/MomiContext';
import {
  STUDIO_CHANNELS,
  buildDailyEngagementSeries,
  formatCompactMetric,
  sliceSeriesByRange,
  summarizeEngagementWindow,
  type DailyEngagementPoint,
  type StudioTimeRange,
} from '../../lib/studioAnalytics';

type EngagementMetricKey = 'views' | 'likes' | 'comments' | 'shares';

interface MetricConfig {
  key: EngagementMetricKey;
  label: string;
  swatchClass: string;
  strokeHex: string;
  kind: 'Area' | 'Bar';
}

const METRIC_CONFIGS: MetricConfig[] = [
  { key: 'views', label: 'Views', swatchClass: 'bg-emerald-500', strokeHex: '#10b981', kind: 'Area' },
  { key: 'likes', label: 'Likes', swatchClass: 'bg-rose-500', strokeHex: '#f43f5e', kind: 'Bar' },
  { key: 'comments', label: 'Comments', swatchClass: 'bg-teal-400', strokeHex: '#14b8a6', kind: 'Bar' },
  { key: 'shares', label: 'Shares', swatchClass: 'bg-amber-500', strokeHex: '#f59e0b', kind: 'Bar' },
];

const TIME_RANGES: Array<{ value: StudioTimeRange; label: string }> = [
  { value: '7d', label: '7D' },
  { value: '14d', label: '14D' },
  { value: '30d', label: '30D' },
];

interface TooltipPayloadEntry {
  dataKey?: string;
  value?: number;
  payload?: DailyEngagementPoint;
}

interface EngagementTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  visibleMetrics: Record<EngagementMetricKey, boolean>;
}

const EngagementTooltip: React.FC<EngagementTooltipProps> = ({
  active,
  payload,
  visibleMetrics,
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="bg-zinc-950/95 border border-zinc-700/80 rounded-xl px-3 py-2.5 shadow-2xl min-w-[172px]">
      <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-zinc-800">
        <span className="text-[11px] font-semibold text-zinc-100">{point.fullDate}</span>
        <span className="text-[10px] font-medium text-emerald-400 tabular-nums">
          {point.engagementRate}% eng.
        </span>
      </div>
      <div className="space-y-1">
        {METRIC_CONFIGS.filter((m) => visibleMetrics[m.key]).map((metric) => (
          <div key={metric.key} className="flex items-center justify-between gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <span className={`w-2 h-2 rounded-sm ${metric.swatchClass}`} />
              {metric.label}
            </span>
            <span className="font-semibold text-zinc-100 tabular-nums">
              {point[metric.key].toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CreatorStudioScreen: React.FC = () => {
  const { currentUser, posts, setActiveScreen } = useMomi();
  const [selectedChannelId, setSelectedChannelId] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<StudioTimeRange>('7d');
  const [showAllPosts, setShowAllPosts] = useState<boolean>(false);
  const [visibleMetrics, setVisibleMetrics] = useState<Record<EngagementMetricKey, boolean>>({
    views: true,
    likes: true,
    comments: true,
    shares: true,
  });

  const combinedChannelStats = useMemo(() => {
    const baseSubs = STUDIO_CHANNELS.reduce((sum, ch) => sum + ch.subscribers, 0);
    const baseRevenue = STUDIO_CHANNELS.reduce((sum, ch) => sum + ch.revenuePkr, 0);
    const baseLikes = STUDIO_CHANNELS.reduce((sum, ch) => sum + ch.likesTotal, 0);
    const liveLikes = posts.reduce((sum, post) => sum + (post.likesCount || 0), 0);
    const liveViews = posts.reduce((sum, post) => sum + (post.viewsCount || 0), 0);

    return {
      subscribers: baseSubs,
      revenuePkr: baseRevenue,
      totalLikes: baseLikes + liveLikes,
      liveViews,
    };
  }, [posts]);

  const activeChannel = useMemo(
    () => STUDIO_CHANNELS.find((ch) => ch.id === selectedChannelId) || null,
    [selectedChannelId]
  );

  const series30d = useMemo(() => buildDailyEngagementSeries(posts, 30), [posts]);

  const visibleSeries = useMemo(
    () => sliceSeriesByRange(series30d, timeRange),
    [series30d, timeRange]
  );

  const summary = useMemo(
    () => summarizeEngagementWindow(visibleSeries),
    [visibleSeries]
  );

  const hasAnyMetricVisible =
    visibleMetrics.views ||
    visibleMetrics.likes ||
    visibleMetrics.comments ||
    visibleMetrics.shares;

  const hasInteractionSeries =
    visibleMetrics.likes || visibleMetrics.comments || visibleMetrics.shares;

  const toggleMetric = (key: EngagementMetricKey) => {
    setVisibleMetrics((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetAllMetrics = () => {
    setVisibleMetrics({
      views: true,
      likes: true,
      comments: true,
      shares: true,
    });
  };

  const displayedPosts = showAllPosts ? posts : posts.slice(0, 4);

  return (
    <div className="w-full p-4 pb-20 space-y-5">
      {/* Studio Header & Channel Context */}
      <div className="flex items-center justify-between gap-3 bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-full object-cover border border-emerald-500/70 shrink-0"
          />
          <div className="min-w-0">
            <span className="text-[11px] text-emerald-400 font-semibold block">
              MomiGram Creator Studio
            </span>
            <select
              aria-label="Select creator channel context"
              value={selectedChannelId}
              onChange={(e) => setSelectedChannelId(e.target.value)}
              className="mt-1 w-full max-w-[235px] bg-zinc-950 text-zinc-100 font-semibold text-xs rounded-lg px-2.5 py-1.5 border border-zinc-800 focus:outline-none focus:border-emerald-500 truncate"
            >
              <option value="all">
                All Channels Combined ({combinedChannelStats.subscribers.toLocaleString()} subs)
              </option>
              {STUDIO_CHANNELS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.subscribers.toLocaleString()} subs)
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="p-2 bg-zinc-800/70 border border-zinc-700/60 rounded-xl text-emerald-400 shrink-0">
          <BarChart3 className="w-5 h-5" />
        </div>
      </div>

      {/* Combined Analytics Overview KPIs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-zinc-400">
              {activeChannel ? 'Channel Subscribers' : 'Total Subscribers'}
            </span>
            <Users className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <h3 className="text-xl font-bold text-zinc-100 tabular-nums">
            {(activeChannel
              ? activeChannel.subscribers
              : combinedChannelStats.subscribers
            ).toLocaleString()}
          </h3>
          <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 mt-1 tabular-nums">
            <TrendingUp className="w-3 h-3 shrink-0" />
            {activeChannel ? activeChannel.handle : `${STUDIO_CHANNELS.length} active channels`}
          </span>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-zinc-400">
              Views ({timeRange.toUpperCase()})
            </span>
            <Eye className="w-4 h-4 text-teal-400 shrink-0" />
          </div>
          <h3 className="text-xl font-bold text-zinc-100 tabular-nums">
            {formatCompactMetric(summary.totalViews)}
          </h3>
          <span
            className={`text-[11px] font-medium flex items-center gap-1 mt-1 tabular-nums ${
              summary.viewsDeltaPct >= 0 ? 'text-teal-400' : 'text-rose-400'
            }`}
          >
            {summary.viewsDeltaPct >= 0 ? (
              <TrendingUp className="w-3 h-3 shrink-0" />
            ) : (
              <TrendingDown className="w-3 h-3 shrink-0" />
            )}
            {summary.viewsDeltaPct >= 0 ? '+' : ''}
            {summary.viewsDeltaPct}% vs prior half
          </span>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-zinc-400">
              Likes ({timeRange.toUpperCase()})
            </span>
            <ThumbsUp className="w-4 h-4 text-rose-400 shrink-0" />
          </div>
          <h3 className="text-xl font-bold text-zinc-100 tabular-nums">
            {summary.totalLikes.toLocaleString()}
          </h3>
          <span className="text-[11px] text-zinc-400 font-medium mt-1 block tabular-nums">
            {summary.avgEngagementRate}% avg eng. rate
          </span>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-zinc-400">Est. Revenue</span>
            <DollarSign className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <h3 className="text-xl font-bold text-amber-400 tabular-nums">
            ₨ {(activeChannel
              ? activeChannel.revenuePkr
              : combinedChannelStats.revenuePkr
            ).toLocaleString()}
          </h3>
          <span className="text-[11px] text-amber-300/90 font-medium mt-1 block">
            Monetized Partner
          </span>
        </div>
      </div>

      {/* Daily Post Engagement Recharts Combo Card */}
      <section
        aria-label="Daily Post Engagement Analytics"
        className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl"
      >
        {/* Header + 7D / 14D / 30D Segmented Control */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-zinc-100">Daily Post Engagement</h3>
            <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
              All channels · {posts.length} live posts ·{' '}
              <span className="tabular-nums">{summary.avgEngagementRate}%</span> rate
            </p>
          </div>

          <div
            role="group"
            aria-label="Select chart time range"
            className="inline-flex items-center gap-0.5 p-1 bg-zinc-950 border border-zinc-800 rounded-lg shrink-0"
          >
            {TIME_RANGES.map((range) => {
              const isActive = timeRange === range.value;
              return (
                <button
                  key={range.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTimeRange(range.value)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {range.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Legend Toggles (Views Area + Likes / Comments / Shares Bars) */}
        <div className="grid grid-cols-2 gap-2 pb-3 mb-3 border-b border-zinc-800/80">
          {METRIC_CONFIGS.map((metric) => {
            const isVisible = visibleMetrics[metric.key];
            const periodTotal =
              metric.key === 'views'
                ? summary.totalViews
                : metric.key === 'likes'
                  ? summary.totalLikes
                  : metric.key === 'comments'
                    ? summary.totalComments
                    : summary.totalShares;

            return (
              <button
                key={metric.key}
                type="button"
                aria-pressed={isVisible}
                onClick={() => toggleMetric(metric.key)}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                  isVisible
                    ? 'bg-zinc-950/80 border-zinc-700/80 text-zinc-100'
                    : 'bg-zinc-950/30 border-zinc-800/50 text-zinc-500'
                }`}
              >
                <span className="flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap">
                  <span
                    className={`w-2 h-2 rounded-sm shrink-0 ${
                      isVisible ? metric.swatchClass : 'bg-zinc-700'
                    }`}
                  />
                  {metric.label}
                </span>
                <span className="text-[11px] font-semibold tabular-nums shrink-0">
                  {formatCompactMetric(periodTotal)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Chart Viewport */}
        {hasAnyMetricVisible ? (
          <div className="h-60 w-full select-none">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ComposedChart
                data={visibleSeries}
                margin={{ top: 8, right: 2, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="studioViewsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />

                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: '#a1a1aa', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  minTickGap={24}
                />

                <YAxis
                  yAxisId="views"
                  orientation="left"
                  hide={!visibleMetrics.views}
                  tickFormatter={formatCompactMetric}
                  tick={{ fill: '#34d399', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />

                <YAxis
                  yAxisId="engagement"
                  orientation="right"
                  hide={!hasInteractionSeries}
                  tickFormatter={formatCompactMetric}
                  tick={{ fill: '#a1a1aa', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />

                <Tooltip
                  content={<EngagementTooltip visibleMetrics={visibleMetrics} />}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                />

                {visibleMetrics.views && (
                  <Area
                    yAxisId="views"
                    type="monotone"
                    dataKey="views"
                    name="Views"
                    stroke="#10b981"
                    strokeWidth={2.2}
                    fill="url(#studioViewsGradient)"
                    activeDot={{ r: 4, strokeWidth: 0, fill: '#34d399' }}
                    animationDuration={200}
                  />
                )}

                {visibleMetrics.likes && (
                  <Bar
                    yAxisId="engagement"
                    dataKey="likes"
                    name="Likes"
                    fill="#f43f5e"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={timeRange === '30d' ? 8 : 14}
                    animationDuration={200}
                  />
                )}

                {visibleMetrics.comments && (
                  <Bar
                    yAxisId="engagement"
                    dataKey="comments"
                    name="Comments"
                    fill="#14b8a6"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={timeRange === '30d' ? 8 : 14}
                    animationDuration={200}
                  />
                )}

                {visibleMetrics.shares && (
                  <Bar
                    yAxisId="engagement"
                    dataKey="shares"
                    name="Shares"
                    fill="#f59e0b"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={timeRange === '30d' ? 8 : 14}
                    animationDuration={200}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-60 w-full flex flex-col items-center justify-center text-center px-4">
            <p className="text-xs font-medium text-zinc-300 mb-1">
              All engagement series are hidden
            </p>
            <p className="text-[11px] text-zinc-500 mb-3">
              Enable one or more metrics above to inspect daily post performance.
            </p>
            <button
              type="button"
              onClick={resetAllMetrics}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              Show All Metrics
            </button>
          </div>
        )}

        {/* Footer Scale Reference */}
        <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-zinc-800/80 text-[11px] text-zinc-400">
          <span>
            {visibleMetrics.views ? 'Left axis: Views (Area)' : 'Area hidden'}
          </span>
          <span className="tabular-nums">
            {summary.interactionsDeltaPct >= 0 ? '+' : ''}
            {summary.interactionsDeltaPct}% interactions
          </span>
        </div>
      </section>

      {/* Channel Posts & Content Performance */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-zinc-200">
            Post Engagement Breakdown ({posts.length})
          </h3>
          {posts.length > 4 ? (
            <button
              type="button"
              onClick={() => setShowAllPosts((prev) => !prev)}
              className="text-xs text-emerald-400 font-semibold hover:underline whitespace-nowrap shrink-0"
            >
              {showAllPosts ? 'Show top 4' : `Manage all (${posts.length})`}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveScreen('create')}
              className="text-xs text-emerald-400 font-semibold hover:underline whitespace-nowrap shrink-0"
            >
              Create post
            </button>
          )}
        </div>

        {displayedPosts.length === 0 ? (
          <div className="bg-zinc-900/90 border border-zinc-800 p-6 rounded-2xl text-center">
            <p className="text-xs text-zinc-300 font-medium mb-1">No creator posts published yet</p>
            <p className="text-[11px] text-zinc-500 mb-3">
              Publish a post or clip to track individual engagement breakdown here.
            </p>
            <button
              type="button"
              onClick={() => setActiveScreen('create')}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              Create First Post
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedPosts.map((post) => (
              <div
                key={post.id}
                className="bg-zinc-900/90 border border-zinc-800 p-3 rounded-2xl flex items-center gap-3"
              >
                <div className="w-20 h-14 rounded-xl overflow-hidden bg-zinc-950 shrink-0 relative">
                  <img
                    src={post.mediaUrls[0]}
                    alt={post.caption || 'Post thumbnail'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Play className="w-5 h-5 text-white fill-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-zinc-100 truncate">
                    {post.caption || 'Untitled MomiGram Post'}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-400 mt-1 tabular-nums">
                    <span>{formatCompactMetric(post.viewsCount)} views</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.likesCount.toLocaleString()} likes</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.commentsCount.toLocaleString()} comments</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.sharesCount.toLocaleString()} shares</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
