/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  DistrictFilter,
  DraftListing,
  ListingMedia,
  MainTab,
  MentionItem,
  PrivateConversation,
  QuotaState,
  RentType,
  RentalGroup,
  RentalListing,
  XiamenDistrict,
} from './types';
import {
  INITIAL_CONVERSATIONS,
  INITIAL_GROUPS,
  INITIAL_LISTINGS,
  INITIAL_MENTIONS,
} from './data/xiamenData';
import { BottomTabBar } from './components/BottomTabBar';
import { ForumFeed } from './components/ForumFeed';
import { ListingDetailModal } from './components/ListingDetailModal';
import { PublishModal } from './components/PublishModal';
import { RentalGroupsView } from './components/RentalGroupsView';
import { MessagesView } from './components/MessagesView';
import { ProfileView } from './components/ProfileView';

const STORAGE_KEYS = {
  listings: 'xm_rental_listings_v2',
  drafts: 'xm_rental_drafts_v1',
  favorites: 'xm_rental_favorites_v1',
  likes: 'xm_rental_likes_v1',
  groups: 'xm_rental_groups_v1',
  conversations: 'xm_rental_convs_v1',
  mentions: 'xm_rental_mentions_v1',
  quota: 'xm_rental_quota_v1',
};

function getTodayDateString(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function formatNowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedDistrict, setSelectedDistrict] =
    useState<DistrictFilter>('全部');

  const [listings, setListings] = useState<RentalListing[]>(() =>
    loadFromStorage(STORAGE_KEYS.listings, INITIAL_LISTINGS)
  );
  const [drafts, setDrafts] = useState<DraftListing[]>(() =>
    loadFromStorage(STORAGE_KEYS.drafts, [])
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.favorites, ['xm-101', 'xm-104'])
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.likes, [])
  );
  const [groups, setGroups] = useState<RentalGroup[]>(() =>
    loadFromStorage(STORAGE_KEYS.groups, INITIAL_GROUPS)
  );
  const [conversations, setConversations] = useState<PrivateConversation[]>(
    () => loadFromStorage(STORAGE_KEYS.conversations, INITIAL_CONVERSATIONS)
  );
  const [mentions, setMentions] = useState<MentionItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.mentions, INITIAL_MENTIONS)
  );

  const [quota, setQuota] = useState<QuotaState>(() => {
    const today = getTodayDateString();
    const saved = loadFromStorage<QuotaState>(STORAGE_KEYS.quota, {
      totalFreeRemaining: 10,
      dailyFreeDate: today,
      dailyFreeRemaining: 1,
      paidPostsCount: 0,
    });
    if (saved.dailyFreeDate !== today) {
      return {
        ...saved,
        dailyFreeDate: today,
        dailyFreeRemaining: saved.totalFreeRemaining > 0 ? 1 : 0,
      };
    }
    return saved;
  });

  const [selectedListing, setSelectedListing] = useState<RentalListing | null>(
    null
  );
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [editingDraft, setEditingDraft] = useState<DraftListing | null>(null);
  const [activeConvId, setActiveConvId] = useState<string | null>(
    conversations[0]?.id ?? null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
    } catch {
      // Ignore quota exceeded for large media previews in memory
    }
  }, [listings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(drafts));
    } catch {
      // Ignore storage limit
    }
  }, [drafts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(likedIds));
  }, [likedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.groups, JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.conversations,
      JSON.stringify(conversations)
    );
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.mentions, JSON.stringify(mentions));
  }, [mentions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.quota, JSON.stringify(quota));
  }, [quota]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const unreadMessagesCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const unreadMentionsCount = useMemo(
    () => mentions.filter((m) => !m.read).length,
    [mentions]
  );

  const ownListings = useMemo(
    () => listings.filter((l) => l.isOwn),
    [listings]
  );

  const favoriteListings = useMemo(
    () => listings.filter((l) => favoriteIds.includes(l.id)),
    [listings, favoriteIds]
  );

  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const adding = !favoriteIds.includes(id);
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(adding ? '已加入我的收藏' : '已取消收藏');
  };

  const handleToggleLike = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const alreadyLiked = likedIds.includes(id);
    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setListings((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              likesCount: Math.max(0, l.likesCount + (alreadyLiked ? -1 : 1)),
            }
          : l
      )
    );
  };

  const handleOpenListingDetail = (listing: RentalListing) => {
    const updated = { ...listing, views: listing.views + 1 };
    setListings((prev) =>
      prev.map((l) => (l.id === listing.id ? { ...l, views: l.views + 1 } : l))
    );
    setSelectedListing(updated);
  };

  const handleQuickCopyContact = async (
    type: 'phone' | 'wechat',
    value: string,
    authorName: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    showToast(
      type === 'phone'
        ? `已复制 ${authorName} 电话：${value}`
        : `已复制 ${authorName} 微信号：${value}`
    );
  };

  const handleForwardListing = async (listing: RentalListing) => {
    const shareText = `【厦门租房·${listing.district}】${listing.title}${
      listing.price ? ` ¥${listing.price}/月` : ''
    }（${listing.location}）`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Ignore clipboard fallback
    }
    showToast('已复制房源转发口令，可粘贴分享给好友或租房群');
  };

  const handleOpenPublish = () => {
    setEditingDraft(null);
    setIsPublishOpen(true);
  };

  const handleEditDraft = (draft: DraftListing) => {
    setEditingDraft(draft);
    setIsPublishOpen(true);
  };

  const handleSaveDraft = (draft: DraftListing) => {
    setDrafts((prev) => {
      const exists = prev.some((d) => d.id === draft.id);
      if (exists) {
        return prev.map((d) => (d.id === draft.id ? draft : d));
      }
      return [draft, ...prev];
    });
  };

  const handleDeleteDraft = (draftId: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
  };

  const handlePublish = (payload: {
    title: string;
    content: string;
    district: XiamenDistrict;
    location: string;
    price?: number;
    rentType: RentType;
    phone: string;
    wechat: string;
    media: ListingMedia[];
    draftIdToDelete?: string;
    isPaidExtra: boolean;
    pinDays: number;
    pinScope: 'site' | 'board';
    pinCost: number;
  }) => {
    const createdAt = formatNowTimestamp();
    const isPinned = payload.pinDays > 0;
    const newListing: RentalListing = {
      id: `xm-${Date.now()}`,
      title: payload.title,
      content: payload.content,
      district: payload.district,
      location: payload.location,
      price: payload.price,
      rentType: payload.rentType,
      phone: payload.phone,
      wechat: payload.wechat,
      media: payload.media,
      createdAt,
      timestamp: Date.now(),
      authorName: '鹭岛租友 · 阿明',
      authorId: 'me',
      isOwn: true,
      isPinned,
      pinScope: isPinned ? payload.pinScope : undefined,
      pinDays: isPinned ? payload.pinDays : undefined,
      views: 1,
      likesCount: 0,
      favoritesCount: 0,
      comments: [],
      aspectHint: payload.media.length > 0 ? 'tall' : 'wide',
    };

    setListings((prev) => [newListing, ...prev]);

    if (payload.draftIdToDelete) {
      setDrafts((prev) => prev.filter((d) => d.id !== payload.draftIdToDelete));
    }

    const today = getTodayDateString();
    setQuota((prev) => {
      if (payload.isPaidExtra) {
        return {
          ...prev,
          dailyFreeDate: today,
          paidPostsCount: prev.paidPostsCount + 1,
        };
      }
      return {
        ...prev,
        dailyFreeDate: today,
        dailyFreeRemaining: Math.max(0, prev.dailyFreeRemaining - 1),
        totalFreeRemaining: Math.max(0, prev.totalFreeRemaining - 1),
      };
    });

    setIsPublishOpen(false);
    setEditingDraft(null);
    setActiveTab('home');
    setSelectedDistrict(payload.district);
    const pinLabel = isPinned
      ? `（已开启${payload.pinScope === 'site' ? '全站' : '版块'}置顶${
          payload.pinDays
        }天）`
      : '';
    showToast(`发布成功${pinLabel}！发布时间：${createdAt}`);
  };

  const handleDeleteOwnListing = (id: string) => {
    setListings((prev) => prev.filter((l) => l.id !== id));
    showToast('已删除该房源帖子');
  };

  const handleAddComment = (listingId: string, text: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const createdAt = `${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    const newComment = {
      id: `c-${Date.now()}`,
      author: '鹭岛租友 · 阿明',
      text,
      createdAt,
    };

    setListings((prev) =>
      prev.map((item) =>
        item.id === listingId
          ? { ...item, comments: [...item.comments, newComment] }
          : item
      )
    );
    setSelectedListing((prev) =>
      prev && prev.id === listingId
        ? { ...prev, comments: [...prev.comments, newComment] }
        : prev
    );
    showToast('评论已发送');
  };

  const handleStartPrivateChat = (listing: RentalListing) => {
    const existing = conversations.find(
      (c) => c.peerId === listing.authorId || c.listingId === listing.id
    );
    if (existing) {
      setActiveConvId(existing.id);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === existing.id ? { ...c, unreadCount: 0 } : c
        )
      );
    } else {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const newConv: PrivateConversation = {
        id: `conv-${Date.now()}`,
        peerId: listing.authorId,
        peerName: listing.authorName,
        district: listing.district,
        listingId: listing.id,
        listingTitle: listing.title,
        unreadCount: 0,
        updatedAt: timeStr,
        messages: [
          {
            id: `pm-${Date.now()}`,
            senderId: 'me',
            text: `你好，我在鹭岛安居看到你发布的「${listing.title}」，请问房子还在租吗？`,
            createdAt: timeStr,
            listingRefTitle: listing.title,
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConvId(newConv.id);
    }
    setSelectedListing(null);
    setActiveTab('messages');
  };

  const handleSelectConversation = (convId: string) => {
    setActiveConvId(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendPrivateMessage = (convId: string, text: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        return {
          ...c,
          updatedAt: timeStr,
          messages: [
            ...c.messages,
            {
              id: `pm-${Date.now()}`,
              senderId: 'me',
              text,
              createdAt: timeStr,
            },
          ],
        };
      })
    );
  };

  const handleToggleJoinGroup = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextJoined = !g.joined;
        return {
          ...g,
          joined: nextJoined,
          memberCount: nextJoined ? g.memberCount + 1 : g.memberCount - 1,
        };
      })
    );
  };

  const handleSendGroupMessage = (
    groupId: string,
    text: string,
    attachedListing?: RentalListing
  ) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          joined: true,
          memberCount: g.joined ? g.memberCount : g.memberCount + 1,
          messages: [
            ...g.messages,
            {
              id: `gm-${Date.now()}`,
              senderName: '鹭岛租友 · 阿明',
              senderId: 'me',
              isOwn: true,
              text,
              createdAt: timeStr,
              attachedListingId: attachedListing?.id,
              attachedListingTitle: attachedListing?.title,
              attachedListingPrice: attachedListing?.price,
            },
          ],
        };
      })
    );
  };

  const handleOpenListingById = (listingId: string) => {
    const found = listings.find((l) => l.id === listingId);
    if (found) {
      handleOpenListingDetail(found);
    } else {
      showToast('该房源帖子可能已被发布者删除');
    }
  };

  const handleMarkMentionsRead = () => {
    setMentions((prev) => prev.map((m) => ({ ...m, read: true })));
  };

  const handleReportListing = (listing: RentalListing) => {
    showToast(`已举报「${listing.title.slice(0, 12)}...」，核实违规将拉黑`);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-900 flex flex-col">
      {/* 顶部栏：严格控制在 52px 高度，遵守移动端 15% 吸顶上限及 3 区规范 */}
      <header className="sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            鹭岛安居
          </button>

          {/* Zone 2: Desktop quick nav links */}
          <nav
            aria-label="桌面端页面切换"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'home'
                  ? 'text-teal-700 font-semibold underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              厦门论坛
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('groups')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'groups'
                  ? 'text-teal-700 font-semibold underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              租房群
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'messages'
                  ? 'text-teal-700 font-semibold underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              私信{unreadMessagesCount > 0 ? `(${unreadMessagesCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'profile'
                  ? 'text-teal-700 font-semibold underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              我的
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleOpenPublish}
            className="h-9 px-3.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            发布房源
          </button>
        </div>
      </header>

      {/* 全局 Toast 反馈 */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg flex items-center gap-2 max-w-[90vw]">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* 主内容区域 */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <ForumFeed
            listings={listings}
            favoriteIds={favoriteIds}
            likedIds={likedIds}
            selectedDistrict={selectedDistrict}
            quota={quota}
            onSelectDistrict={setSelectedDistrict}
            onToggleFavorite={handleToggleFavorite}
            onToggleLike={handleToggleLike}
            onSelectListing={handleOpenListingDetail}
            onStartPrivateChat={handleStartPrivateChat}
            onForwardListing={handleForwardListing}
            onAddComment={handleAddComment}
            onQuickCopyContact={handleQuickCopyContact}
            onOpenPublish={handleOpenPublish}
          />
        )}

        {activeTab === 'groups' && (
          <RentalGroupsView
            groups={groups}
            ownListings={ownListings}
            onToggleJoin={handleToggleJoinGroup}
            onSendGroupMessage={handleSendGroupMessage}
            onOpenListingById={handleOpenListingById}
          />
        )}

        {activeTab === 'messages' && (
          <MessagesView
            conversations={conversations}
            activeConversationId={activeConvId}
            onSelectConversation={handleSelectConversation}
            onSendMessage={handleSendPrivateMessage}
            onOpenListingById={handleOpenListingById}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            quota={quota}
            ownListings={ownListings}
            drafts={drafts}
            favoriteListings={favoriteListings}
            mentions={mentions}
            unreadMessagesCount={unreadMessagesCount}
            onDeleteOwnListing={handleDeleteOwnListing}
            onEditDraft={handleEditDraft}
            onDeleteDraft={handleDeleteDraft}
            onOpenListing={handleOpenListingDetail}
            onToggleFavorite={(id) => handleToggleFavorite(id)}
            onMarkMentionsRead={handleMarkMentionsRead}
            onOpenMessagesTab={() => setActiveTab('messages')}
            onOpenPublish={handleOpenPublish}
          />
        )}
      </main>

      {/* 底部五栏导航：首页、租房群、发布（图标最大）、私信、我的 */}
      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenPublish={handleOpenPublish}
        unreadMessagesCount={unreadMessagesCount}
        unreadMentionsCount={unreadMentionsCount}
      />

      {/* 房源详情弹窗 */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          isFavorite={favoriteIds.includes(selectedListing.id)}
          onClose={() => setSelectedListing(null)}
          onToggleFavorite={(id) => handleToggleFavorite(id)}
          onStartPrivateChat={handleStartPrivateChat}
          onAddComment={handleAddComment}
          onReportListing={handleReportListing}
        />
      )}

      {/* 发布帖子界面 */}
      <PublishModal
        isOpen={isPublishOpen}
        onClose={() => {
          setIsPublishOpen(false);
          setEditingDraft(null);
        }}
        quota={quota}
        drafts={drafts}
        initialDraft={editingDraft}
        onPublish={handlePublish}
        onSaveDraft={handleSaveDraft}
        onDeleteDraft={handleDeleteDraft}
      />
    </div>
  );
}
