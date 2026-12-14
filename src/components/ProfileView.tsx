import React, { useState } from 'react';
import {
  FileText,
  Heart,
  AtSign,
  MessageCircle,
  Headphones,
  ChevronRight,
  ArrowLeft,
  Trash2,
  Clock,
  Send,
  Edit3,
  AlertTriangle,
} from 'lucide-react';
import {
  DraftListing,
  MentionItem,
  ProfileSubView,
  QuotaState,
  RentalListing,
} from '../types';
import { ImageWithFallback } from './ImageWithFallback';

interface ProfileViewProps {
  quota: QuotaState;
  ownListings: RentalListing[];
  drafts: DraftListing[];
  favoriteListings: RentalListing[];
  mentions: MentionItem[];
  unreadMessagesCount: number;
  onDeleteOwnListing: (id: string) => void;
  onEditDraft: (draft: DraftListing) => void;
  onDeleteDraft: (id: string) => void;
  onOpenListing: (listing: RentalListing) => void;
  onToggleFavorite: (id: string) => void;
  onMarkMentionsRead: () => void;
  onOpenMessagesTab: () => void;
  onOpenPublish: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  quota,
  ownListings,
  drafts,
  favoriteListings,
  mentions,
  unreadMessagesCount,
  onDeleteOwnListing,
  onEditDraft,
  onDeleteDraft,
  onOpenListing,
  onToggleFavorite,
  onMarkMentionsRead,
  onOpenMessagesTab,
  onOpenPublish,
}) => {
  const [subView, setSubView] = useState<ProfileSubView>('menu');
  const [postsTab, setPostsTab] = useState<'published' | 'drafts'>('published');
  const [supportMessages, setSupportMessages] = useState([
    {
      id: 'sup-1',
      from: 'support',
      text: '您好，这里是鹭岛安居厦门租房官方客服。遇到虚假房源、冒充房东或“推A看B”问题，请直接发送房源标题或截图说明，核实后将立即拉黑处理。',
      time: '在线值守',
    },
  ]);
  const [supportInput, setSupportInput] = useState('');

  const unreadMentions = mentions.filter((m) => !m.read).length;

  const handleOpenMentions = () => {
    onMarkMentionsRead();
    setSubView('mentions');
  };

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = supportInput.trim();
    if (!trimmed) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setSupportMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text: trimmed, time },
      {
        id: `s-${Date.now() + 1}`,
        from: 'support',
        text: '已收到您的反馈，厦门本地风控专员将在15分钟内跟进核查，感谢共同维护真实租房环境！',
        time,
      },
    ]);
    setSupportInput('');
  };

  // 子页面头部返回条
  const renderSubHeader = (title: string) => (
    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-200/80">
      <button
        type="button"
        onClick={() => setSubView('menu')}
        className="h-10 px-2.5 -ml-2 rounded-xl text-slate-700 hover:bg-slate-100 flex items-center gap-1 text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>返回</span>
      </button>
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 pt-4 pb-24">
      {subView === 'menu' && (
        <div className="space-y-4">
          {/* 个人主页信息卡片 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white text-xl font-bold flex items-center justify-center shrink-0">
                  厦
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-slate-900 truncate">
                    鹭岛租友 · 阿明
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    厦门实名认证用户 · 诚信租房守约中
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenPublish}
                className="h-10 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shrink-0 whitespace-nowrap"
              >
                去发帖
              </button>
            </div>

            {/* 额度明细 */}
            <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-100 text-center">
              <div>
                <div className="text-lg font-bold text-slate-900 tabular-nums">
                  {quota.dailyFreeRemaining}/1
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  今日免费额度
                </div>
              </div>
              <div>
                <div className="text-lg font-bold text-teal-700 tabular-nums">
                  {quota.totalFreeRemaining}/10
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  总免费剩余帖数
                </div>
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 tabular-nums">
                  ¥5/条
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  超出额度计费
                </div>
              </div>
            </div>
          </section>

          {/* 我的主页五大功能模块 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
            {/* 1. 我的帖子（含草稿箱） */}
            <button
              type="button"
              onClick={() => {
                setPostsTab('published');
                setSubView('my-posts');
              }}
              className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    我的帖子
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    已发布 {ownListings.length} 条 · 草稿箱 {drafts.length} 条
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* 2. 我的收藏 */}
            <button
              type="button"
              onClick={() => setSubView('favorites')}
              className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    我的收藏
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    共收藏 {favoriteListings.length} 套房源
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* 3. 提到我的 */}
            <button
              type="button"
              onClick={handleOpenMentions}
              className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <AtSign className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    提到我的
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    群聊与房源评论 @提醒
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadMentions > 0 && (
                  <span className="text-xs font-semibold text-rose-600 tabular-nums">
                    {unreadMentions} 条未读
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>

            {/* 4. 我的私信 */}
            <button
              type="button"
              onClick={onOpenMessagesTab}
              className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    我的私信
                  </div>
                  <div className="text-xs text-slate-400">
                    查看房东/租客点对点消息
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadMessagesCount > 0 && (
                  <span className="text-xs font-semibold text-rose-600 tabular-nums">
                    {unreadMessagesCount} 条未读
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>

            {/* 5. 联系客服 */}
            <button
              type="button"
              onClick={() => setSubView('support')}
              className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    联系客服
                  </div>
                  <div className="text-xs text-slate-400">
                    举报虚假房源、推A看B或费用咨询
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </section>
        </div>
      )}

      {/* 子视图 1: 我的帖子 & 草稿箱 */}
      {subView === 'my-posts' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          {renderSubHeader('我的帖子')}

          <div className="flex items-center gap-2 mb-4 p-1 bg-slate-100 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setPostsTab('published')}
              className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors ${
                postsTab === 'published'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              已发布 ({ownListings.length})
            </button>
            <button
              type="button"
              onClick={() => setPostsTab('drafts')}
              className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors ${
                postsTab === 'drafts'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              草稿箱 ({drafts.length})
            </button>
          </div>

          {postsTab === 'published' ? (
            ownListings.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-slate-500">
                  你还没有发布过租房帖子
                </p>
                <button
                  type="button"
                  onClick={onOpenPublish}
                  className="h-10 px-4 rounded-xl bg-teal-700 text-white text-xs font-semibold"
                >
                  立即免费发帖
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {ownListings.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200/80 hover:border-teal-600/40"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenListing(item)}
                      className="flex items-start gap-3 flex-1 min-w-0 text-left"
                    >
                      {item.media[0]?.type === 'image' && (
                        <ImageWithFallback
                          src={item.media[0].url}
                          alt={item.title}
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-slate-900 line-clamp-1">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {item.district} · {item.location}
                          {item.price ? ` · ¥${item.price}/月` : ''}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          <span>发布时间：{item.createdAt}</span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOwnListing(item.id)}
                      aria-label="删除帖子"
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : drafts.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              草稿箱为空，发帖时点击“存草稿”即可暂存内容。
            </div>
          ) : (
            <div className="space-y-3">
              {drafts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/80"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {d.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 tabular-nums">
                      {d.district} · 保存于 {d.savedAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditDraft(d)}
                      className="h-9 px-3 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 text-xs font-semibold flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>继续编辑</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(d.id)}
                      aria-label="删除草稿"
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 子视图 2: 我的收藏 */}
      {subView === 'favorites' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          {renderSubHeader('我的收藏')}
          {favoriteListings.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              暂无收藏房源，在首页点击心形图标即可收藏。
            </div>
          ) : (
            <div className="space-y-3">
              {favoriteListings.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200/80"
                >
                  <button
                    type="button"
                    onClick={() => onOpenListing(item)}
                    className="flex items-start gap-3 flex-1 min-w-0 text-left"
                  >
                    {item.media[0]?.type === 'image' && (
                      <ImageWithFallback
                        src={item.media[0].url}
                        alt={item.title}
                        className="w-16 h-16 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {item.district} · {item.location}
                      </div>
                      <div className="text-xs font-bold text-rose-600 mt-1 tabular-nums">
                        {item.price ? `¥${item.price}/月` : '面议'} ·{' '}
                        <span className="font-normal text-slate-400">
                          {item.createdAt}
                        </span>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label="取消收藏"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 shrink-0"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 子视图 3: 提到我的 */}
      {subView === 'mentions' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          {renderSubHeader('提到我的')}
          {mentions.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              暂无 @提到我的 动态
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {mentions.map((m) => (
                <div key={m.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      {m.fromUser} · {m.source}
                    </span>
                    <span className="tabular-nums">{m.createdAt}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {m.snippet}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 子视图 4: 联系客服 */}
      {subView === 'support' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col min-h-[65vh]">
          {renderSubHeader('联系客服')}

          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              严厉打击虚假房源、冒充房东/转租、推A看B行为，一经核实永久拉黑账号并公示微信号。
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 bg-[#F8FAFB] rounded-xl p-3.5 mb-3">
            {supportMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.from === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.from === 'user'
                      ? 'bg-teal-700 text-white rounded-tr-sm'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">
                  {msg.time}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendSupport} className="flex gap-2">
            <input
              type="text"
              value={supportInput}
              onChange={(e) => setSupportInput(e.target.value)}
              placeholder="输入举报信息或客服咨询问题..."
              className="flex-1 h-11 px-3.5 rounded-xl bg-slate-100 focus:bg-white border border-transparent focus:border-teal-600 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium flex items-center gap-1 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>发送</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
