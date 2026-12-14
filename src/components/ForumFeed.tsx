import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Phone,
  MessageCircle,
  Share2,
  ThumbsUp,
  MessageSquare,
  ArrowUp,
  Heart,
  MapPin,
  Play,
  X,
  Send,
  AlertTriangle,
} from 'lucide-react';
import {
  DistrictFilter,
  QuotaState,
  RentType,
  RentalListing,
} from '../types';
import { XIAMEN_DISTRICTS } from '../data/xiamenData';
import { ImageWithFallback } from './ImageWithFallback';

interface ForumFeedProps {
  listings: RentalListing[];
  favoriteIds: string[];
  likedIds: string[];
  selectedDistrict: DistrictFilter;
  quota: QuotaState;
  onSelectDistrict: (district: DistrictFilter) => void;
  onToggleFavorite: (id: string, e?: React.MouseEvent) => void;
  onToggleLike: (id: string, e?: React.MouseEvent) => void;
  onSelectListing: (listing: RentalListing) => void;
  onStartPrivateChat: (listing: RentalListing) => void;
  onForwardListing: (listing: RentalListing) => void;
  onAddComment: (listingId: string, text: string) => void;
  onQuickCopyContact: (
    type: 'phone' | 'wechat',
    value: string,
    authorName: string
  ) => void;
  onOpenPublish: () => void;
}

type PriceRangeFilter = 'all' | 'under2000' | '2000to3500' | 'over3500';
type SortOption = 'latest' | 'price-asc' | 'price-desc';

const AVATAR_TONES = [
  'bg-sky-600 text-white',
  'bg-teal-700 text-white',
  'bg-amber-600 text-white',
  'bg-indigo-600 text-white',
  'bg-emerald-700 text-white',
  'bg-rose-600 text-white',
];

function getAvatarTone(id: string): string {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) {
    sum += id.charCodeAt(i);
  }
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

export const ForumFeed: React.FC<ForumFeedProps> = ({
  listings,
  favoriteIds,
  likedIds,
  selectedDistrict,
  quota,
  onSelectDistrict,
  onToggleFavorite,
  onToggleLike,
  onSelectListing,
  onStartPrivateChat,
  onForwardListing,
  onAddComment,
  onQuickCopyContact,
  onOpenPublish,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [rentTypeFilter, setRentTypeFilter] = useState<'全部' | RentType>('全部');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [showFilters, setShowFilters] = useState(false);

  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [openCommentBoxId, setOpenCommentBoxId] = useState<string | null>(null);
  const [inlineCommentText, setInlineCommentText] = useState('');

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (selectedDistrict !== '全部' && item.district !== selectedDistrict) {
        return false;
      }
      if (rentTypeFilter !== '全部' && item.rentType !== rentTypeFilter) {
        return false;
      }
      if (priceRange !== 'all') {
        const p = item.price ?? 0;
        if (priceRange === 'under2000' && (p <= 0 || p >= 2000)) return false;
        if (priceRange === '2000to3500' && (p < 2000 || p > 3500)) return false;
        if (priceRange === 'over3500' && p <= 3500) return false;
      }
      if (q) {
        const haystack =
          `${item.title} ${item.content} ${item.district} ${item.location} ${item.authorName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const isEffectivePinned = (item: RentalListing) => {
      if (!item.isPinned) return false;
      if (item.pinScope === 'board' && selectedDistrict === '全部') {
        return false;
      }
      return true;
    };

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    } else {
      sorted.sort((a, b) => {
        const aPinned = isEffectivePinned(a);
        const bPinned = isEffectivePinned(b);
        if (aPinned && !bPinned) return -1;
        if (!aPinned && bPinned) return 1;
        return b.timestamp - a.timestamp;
      });
    }
    return sorted;
  }, [listings, selectedDistrict, rentTypeFilter, priceRange, searchQuery, sortBy]);

  const activeFilterCount =
    (rentTypeFilter !== '全部' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (sortBy !== 'latest' ? 1 : 0);

  const toggleExpandText = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmitInlineComment = (listingId: string, e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inlineCommentText.trim();
    if (!trimmed) return;
    onAddComment(listingId, trimmed);
    setInlineCommentText('');
  };

  const districtCounts = useMemo(() => {
    const map: Record<string, number> = {};
    XIAMEN_DISTRICTS.forEach((d) => {
      map[d.id] = listings.filter((l) => l.district === d.id).length;
    });
    return map;
  }, [listings]);

  return (
    <div className="w-full">
      {/* 顶部搜索与厦门区域筛选栏 */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-3 pb-3 space-y-3">
          {/* 搜索框 + 筛选开关 */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索厦门小区、地铁口、曾厝垵、软件园、直租..."
                className="w-full h-11 pl-10 pr-9 bg-slate-100/90 hover:bg-slate-100 focus:bg-white rounded-xl text-sm text-slate-900 placeholder:text-slate-400 border border-transparent focus:border-teal-600 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="清空搜索"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`h-11 px-3.5 rounded-xl text-sm font-medium flex items-center gap-1.5 border transition-colors shrink-0 whitespace-nowrap ${
                showFilters || activeFilterCount > 0
                  ? 'bg-teal-50 border-teal-600/40 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>筛选</span>
              {activeFilterCount > 0 && (
                <span className="tabular-nums text-xs font-semibold text-teal-700">
                  ({activeFilterCount})
                </span>
              )}
            </button>
          </div>

          {/* 厦门六区选择栏 */}
          <div
            role="tablist"
            aria-label="厦门区域选择"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedDistrict === '全部'}
              onClick={() => onSelectDistrict('全部')}
              className={`h-10 px-3.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedDistrict === '全部'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              全部区域
            </button>
            {XIAMEN_DISTRICTS.map((d) => {
              const active = selectedDistrict === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectDistrict(d.id)}
                  className={`h-10 px-3.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {d.name}
                  <span
                    className={`ml-1 text-xs ${
                      active ? 'text-teal-100' : 'text-slate-400'
                    }`}
                  >
                    {d.note ? `(${d.zone}·${d.note})` : `(${d.zone})`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 展开的高级筛选条 */}
          {showFilters && (
            <div className="pt-2.5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-500">类型</div>
                <div className="flex flex-wrap gap-1.5">
                  {(['全部', '整租', '合租', '转租', '求租'] as const).map(
                    (type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setRentTypeFilter(type)}
                        className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          rentTypeFilter === type
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {type}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-500">
                  月租预算
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: '不限' },
                    { id: 'under2000', label: '2000以下' },
                    { id: '2000to3500', label: '2000-3500' },
                    { id: 'over3500', label: '3500以上' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPriceRange(opt.id as PriceRangeFilter)}
                      className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        priceRange === opt.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-500">排序</div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'latest', label: '最新发布' },
                    { id: 'price-asc', label: '租金从低到高' },
                    { id: 'price-desc', label: '租金从高到低' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id as SortOption)}
                      className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        sortBy === opt.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRentTypeFilter('全部');
                        setPriceRange('all');
                        setSortBy('latest');
                      }}
                      className="h-9 px-2.5 text-xs text-teal-700 hover:underline whitespace-nowrap"
                    >
                      重置
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 论坛式主页内容区 */}
      <div className="max-w-6xl mx-auto px-0 sm:px-4 pt-3 pb-24 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
        {/* 左侧主贴流 */}
        <div className="space-y-2.5 sm:space-y-3">
          {filteredListings.length === 0 ? (
            <div className="bg-white sm:rounded-2xl border-y sm:border border-slate-200/80 py-16 px-6 text-center">
              <p className="text-base font-medium text-slate-800">
                暂无符合条件的厦门房源帖子
              </p>
              <p className="text-sm text-slate-500 mt-1">
                试试切换其他区域或重置筛选条件，也可以立即发帖求租/出租。
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onSelectDistrict('全部');
                  setRentTypeFilter('全部');
                  setPriceRange('all');
                }}
                className="mt-4 h-11 px-5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
              >
                查看全部帖子
              </button>
            </div>
          ) : (
            filteredListings.map((item) => {
              const isFav = favoriteIds.includes(item.id);
              const isLiked = likedIds.includes(item.id);
              const isExpanded = expandedIds.includes(item.id);
              const showInlineComments = openCommentBoxId === item.id;
              const districtMeta = XIAMEN_DISTRICTS.find(
                (d) => d.id === item.district
              );
              const mediaList = item.media.slice(0, 9);

              return (
                <article
                  key={item.id}
                  className="relative bg-white sm:rounded-xl border-y sm:border border-slate-200/80 px-4 pt-3.5 pb-3 transition-colors"
                >
                  {/* 置顶标记（右上角贴边，类似论坛截图） */}
                  {item.isPinned &&
                    (item.pinScope !== 'board' ||
                      selectedDistrict !== '全部') && (
                      <div className="flex justify-end mb-1 -mt-1.5">
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold bg-rose-600 text-white px-1.5 py-0.5 rounded">
                          <ArrowUp className="w-3 h-3" strokeWidth={2.5} />
                          <span>
                            {item.pinScope === 'board' ? '版块置顶' : '置顶'}
                          </span>
                        </span>
                      </div>
                    )}

                  {/* 第一行：头像 + 发帖人/区县/时间/浏览 + 电话/微信快捷按钮 */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${getAvatarTone(
                          item.authorId
                        )}`}
                      >
                        {item.authorName.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[15px] font-semibold text-slate-900 truncate">
                            {item.authorName}
                          </span>
                        </div>
                        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                          <button
                            type="button"
                            onClick={() => onSelectDistrict(item.district)}
                            className="text-[#1677FF] hover:underline font-medium"
                          >
                            {item.district}
                          </button>
                          <span className="tabular-nums">
                            {item.createdAt.slice(5)}
                          </span>
                          <span className="tabular-nums">
                            浏览{item.views}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 右侧 电话 & 微信 按钮 */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onQuickCopyContact('phone', item.phone, item.authorName)
                        }
                        className="h-8 px-2.5 rounded-full bg-[#1677FF] hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 fill-current" />
                        <span>电话</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onQuickCopyContact(
                            'wechat',
                            item.wechat || item.phone,
                            item.authorName
                          )
                        }
                        className="h-8 px-2.5 rounded-full bg-[#07C160] hover:bg-emerald-600 text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current" />
                        <span>微信</span>
                      </button>
                    </div>
                  </div>

                  {/* 第二部分：加粗标题 + 正文 + 全文按钮 */}
                  <div
                    onClick={() => onSelectListing(item)}
                    className="mt-3 cursor-pointer space-y-1.5"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <h3 className="text-[15px] sm:text-base font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      {item.price && item.price > 0 && (
                        <span className="text-sm font-bold text-rose-600 tabular-nums shrink-0">
                          ¥{item.price}/月
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>
                        {item.district}（{districtMeta?.zone}）· {item.location} ·{' '}
                        {item.rentType}
                      </span>
                    </div>

                    <p
                      className={`text-sm text-slate-700 leading-relaxed whitespace-pre-line ${
                        isExpanded ? '' : 'line-clamp-2'
                      }`}
                    >
                      {item.content}
                    </p>

                    <button
                      type="button"
                      onClick={(e) => toggleExpandText(item.id, e)}
                      className="text-sm text-[#3B82F6] hover:underline font-medium py-0.5"
                    >
                      {isExpanded ? '收起' : '全文'}
                    </button>
                  </div>

                  {/* 第三部分：论坛九宫格 / 3列实拍图 */}
                  {mediaList.length > 0 && (
                    <div
                      onClick={() => onSelectListing(item)}
                      className={`mt-2.5 grid gap-1.5 cursor-pointer ${
                        mediaList.length === 1
                          ? 'grid-cols-2 sm:grid-cols-3'
                          : 'grid-cols-3'
                      }`}
                    >
                      {mediaList.map((m) => (
                        <div
                          key={m.id}
                          className="relative aspect-[4/3] sm:aspect-square rounded-md overflow-hidden bg-slate-100"
                        >
                          {m.type === 'image' ? (
                            <ImageWithFallback
                              src={m.url}
                              alt={item.title}
                              fallbackTitle={item.title}
                              className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                            />
                          ) : (
                            <div className="relative w-full h-full bg-slate-900">
                              <video
                                src={m.url}
                                className="w-full h-full object-cover opacity-90"
                                muted
                                playsInline
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                <span className="w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center">
                                  <Play className="w-4 h-4 fill-current ml-0.5" />
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 第四部分：转发 / 私信 / 点赞 / 评论 底部互动行 */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-5 items-center text-xs text-slate-600">
                    <button
                      type="button"
                      onClick={() => onForwardListing(item)}
                      className="min-h-[38px] flex items-center justify-center gap-1 hover:text-teal-700 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>转发</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onStartPrivateChat(item)}
                      className="min-h-[38px] flex items-center justify-center gap-1 hover:text-teal-700 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>私信</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => onToggleLike(item.id, e)}
                      className={`min-h-[38px] flex items-center justify-center gap-1 rounded-lg transition-colors whitespace-nowrap tabular-nums ${
                        isLiked
                          ? 'text-teal-700 font-semibold'
                          : 'hover:text-teal-700 hover:bg-slate-50'
                      }`}
                    >
                      <ThumbsUp
                        className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`}
                      />
                      <span>点赞{item.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenCommentBoxId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      className="min-h-[38px] flex items-center justify-center gap-1 hover:text-teal-700 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap tabular-nums"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>评论({item.comments.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => onToggleFavorite(item.id, e)}
                      aria-label={isFav ? '取消收藏' : '收藏'}
                      className={`min-h-[38px] flex items-center justify-center gap-1 rounded-lg transition-colors whitespace-nowrap ${
                        isFav
                          ? 'text-rose-600 font-semibold'
                          : 'hover:text-rose-600 hover:bg-slate-50'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`}
                      />
                      <span>{isFav ? '已藏' : '收藏'}</span>
                    </button>
                  </div>

                  {/* 第五部分：评论预览区与快捷回复输入框 */}
                  {(item.comments.length > 0 || showInlineComments) && (
                    <div className="mt-2 rounded-lg bg-[#F4F5F7] px-3 py-2.5 space-y-2">
                      {item.comments.map((c) => (
                        <div
                          key={c.id}
                          className="text-[13px] leading-snug text-slate-700"
                        >
                          <span className="text-[#2563EB] font-medium">
                            {c.author}：
                          </span>
                          <span>{c.text}</span>
                        </div>
                      ))}

                      {showInlineComments && (
                        <form
                          onSubmit={(e) => handleSubmitInlineComment(item.id, e)}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={inlineCommentText}
                            onChange={(e) => setInlineCommentText(e.target.value)}
                            placeholder="写一条留言咨询房东..."
                            className="flex-1 h-9 px-3 rounded-lg bg-white border border-slate-200 focus:border-teal-600 text-xs focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="h-9 px-3 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium flex items-center gap-1 shrink-0"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>发送</span>
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* 右侧桌面端论坛边栏 */}
        <aside className="hidden lg:block space-y-4 sticky top-[68px]">
          {/* 发帖引导与额度卡片 */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                厦门租房交流板
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                共 {listings.length} 帖
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              每天可免费发1帖，共10条免费额度，超出部分5元/条。支持保存草稿、多图及看房视频。
            </p>
            <div className="grid grid-cols-2 gap-2 text-center bg-slate-50 rounded-lg p-2.5">
              <div>
                <div className="text-base font-bold text-slate-900 tabular-nums">
                  {quota.dailyFreeRemaining}/1
                </div>
                <div className="text-[11px] text-slate-500">今日免费剩余</div>
              </div>
              <div>
                <div className="text-base font-bold text-teal-700 tabular-nums">
                  {quota.totalFreeRemaining}/10
                </div>
                <div className="text-[11px] text-slate-500">总免费额度</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenPublish}
              className="w-full h-10 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
            >
              立即发布房源
            </button>
          </div>

          {/* 六区帖子数快捷切换 */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">厦门分区直达</h3>
            <div className="divide-y divide-slate-100">
              {XIAMEN_DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectDistrict(d.id)}
                  className={`w-full py-2.5 flex items-center justify-between text-xs transition-colors ${
                    selectedDistrict === d.id
                      ? 'text-teal-700 font-semibold'
                      : 'text-slate-700 hover:text-teal-700'
                  }`}
                >
                  <span>
                    {d.name}（{d.zone}
                    {d.note ? `·${d.note}` : ''}）
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {districtCounts[d.id] ?? 0} 帖
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 论坛守则警告 */}
          <div className="bg-rose-50 rounded-xl border border-rose-200 p-4 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="text-xs font-semibold text-rose-700 leading-relaxed">
              严谨发布虚假房源，冒充房东/转租，推A看B，违者拉黑。
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
