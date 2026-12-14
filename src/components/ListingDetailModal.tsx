import React, { useState } from 'react';
import {
  X,
  Heart,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  Copy,
  Check,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { RentalListing } from '../types';
import { XIAMEN_DISTRICTS } from '../data/xiamenData';
import { ImageWithFallback } from './ImageWithFallback';

interface ListingDetailModalProps {
  listing: RentalListing;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onStartPrivateChat: (listing: RentalListing) => void;
  onAddComment: (listingId: string, text: string) => void;
  onReportListing: (listing: RentalListing) => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  isFavorite,
  onClose,
  onToggleFavorite,
  onStartPrivateChat,
  onAddComment,
  onReportListing,
}) => {
  const [copiedField, setCopiedField] = useState<'phone' | 'wechat' | null>(
    null
  );
  const [commentText, setCommentText] = useState('');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [reported, setReported] = useState(false);

  const districtMeta = XIAMEN_DISTRICTS.find((d) => d.id === listing.district);

  const handleCopy = async (value: string, field: 'phone' | 'wechat') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(listing.id, trimmed);
    setCommentText('');
  };

  const currentMedia = listing.media[activeMediaIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-3xl max-h-[92vh] bg-white rounded-t-3xl md:rounded-2xl flex flex-col overflow-hidden shadow-xl"
      >
        {/* 顶部标题栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-semibold text-slate-900 truncate">
              {listing.authorName}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500 whitespace-nowrap">
              {districtMeta?.fullLabel ?? listing.district}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭详情"
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容滚动区 */}
        <div className="flex-1 overflow-y-auto">
          {/* 图片/视频展示 */}
          {listing.media.length > 0 && currentMedia && (
            <div className="bg-slate-950 relative">
              {currentMedia.type === 'image' ? (
                <ImageWithFallback
                  src={currentMedia.url}
                  alt={listing.title}
                  fallbackTitle={listing.title}
                  className="w-full max-h-[420px] object-contain mx-auto"
                />
              ) : (
                <video
                  src={currentMedia.url}
                  controls
                  playsInline
                  className="w-full max-h-[420px] mx-auto"
                />
              )}

              {listing.media.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-900/90 overflow-x-auto px-4">
                  {listing.media.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMediaIndex(idx)}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                        idx === activeMediaIndex
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {m.type === 'video' ? '视频' : `图片 ${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="p-4 sm:p-6 space-y-5">
            {/* 价格与标题 */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  {listing.price && listing.price > 0 ? (
                    <>
                      <span className="text-2xl font-bold text-rose-600 tabular-nums">
                        ¥{listing.price}
                      </span>
                      <span className="text-xs text-slate-500">/月</span>
                    </>
                  ) : (
                    <span className="text-lg font-bold text-teal-700">
                      租金面议
                    </span>
                  )}
                  <span className="text-slate-300 mx-1" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-sm font-medium text-slate-700">
                    {listing.rentType}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>发布时间：{listing.createdAt}</span>
                </div>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {listing.title}
              </h2>

              <div className="flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                <span>
                  {listing.district}（{districtMeta?.zone}）·{' '}
                  {listing.location || '位置未填'}
                </span>
              </div>
            </div>

            {/* 正文详情 */}
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 mb-2">
                房源描述
              </h3>
              <p className="text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">
                {listing.content}
              </p>
            </div>

            {/* 联系方式 */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  联系发布者
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (!reported) {
                      setReported(true);
                      onReportListing(listing);
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{reported ? '已提交核查' : '举报虚假/推A看B'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-slate-200/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <Phone className="w-4 h-4 text-teal-700 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-400">电话</div>
                      <div className="text-sm font-medium text-slate-900 tabular-nums truncate">
                        {listing.phone}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(listing.phone, 'phone')}
                    className="h-9 px-2.5 rounded-md text-xs font-medium text-teal-700 hover:bg-teal-50 flex items-center gap-1 shrink-0"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-slate-200/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare className="w-4 h-4 text-teal-700 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-400">微信</div>
                      <div className="text-sm font-medium text-slate-900 tabular-nums truncate">
                        {listing.wechat || '未单独填写'}
                      </div>
                    </div>
                  </div>
                  {listing.wechat && (
                    <button
                      type="button"
                      onClick={() => handleCopy(listing.wechat, 'wechat')}
                      className="h-9 px-2.5 rounded-md text-xs font-medium text-teal-700 hover:bg-teal-50 flex items-center gap-1 shrink-0"
                    >
                      {copiedField === 'wechat' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>已复制</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>复制</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 留言区 */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <h3 className="text-xs font-semibold text-slate-500">
                房源咨询留言 ({listing.comments.length})
              </h3>
              {listing.comments.length === 0 ? (
                <p className="text-xs text-slate-400">
                  暂无留言，欢迎询问看房时间或水电细节。
                </p>
              ) : (
                <div className="space-y-2.5">
                  {listing.comments.map((c) => (
                    <div
                      key={c.id}
                      className="text-sm bg-slate-50 rounded-xl px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="font-medium text-slate-700">
                          {c.author}
                        </span>
                        <span className="tabular-nums">{c.createdAt}</span>
                      </div>
                      <p className="text-slate-800">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleCommentSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="留言询问水电、入住时间..."
                  className="flex-1 h-11 px-3.5 rounded-xl bg-slate-100 focus:bg-white border border-transparent focus:border-teal-600 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 flex items-center gap-1 shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>发送</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* 底部操作栏 */}
        <div className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-3 shrink-0 pb-safe">
          <button
            type="button"
            onClick={() => onToggleFavorite(listing.id)}
            className={`h-12 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
              isFavorite
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
            />
            <span>{isFavorite ? '已收藏' : '收藏'}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartPrivateChat(listing)}
            className="flex-1 h-12 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>私信联系房东</span>
          </button>
        </div>
      </div>
    </div>
  );
};
