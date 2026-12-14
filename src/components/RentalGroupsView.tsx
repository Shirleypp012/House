import React, { useState } from 'react';
import {
  Users,
  Send,
  ArrowLeft,
  UserPlus,
  Check,
  Home,
} from 'lucide-react';
import { RentalGroup, RentalListing } from '../types';

interface RentalGroupsViewProps {
  groups: RentalGroup[];
  ownListings: RentalListing[];
  onToggleJoin: (groupId: string) => void;
  onSendGroupMessage: (
    groupId: string,
    text: string,
    attachedListing?: RentalListing
  ) => void;
  onOpenListingById: (listingId: string) => void;
}

export const RentalGroupsView: React.FC<RentalGroupsViewProps> = ({
  groups,
  ownListings,
  onToggleJoin,
  onSendGroupMessage,
  onOpenListingById,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(
    groups[0]?.id ?? null
  );
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [showSharePicker, setShowSharePicker] = useState(false);

  const activeGroup =
    groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup) return;
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    onSendGroupMessage(activeGroup.id, trimmed);
    setMessageInput('');
  };

  const handleShareListing = (listing: RentalListing) => {
    if (!activeGroup) return;
    onSendGroupMessage(
      activeGroup.id,
      `分享一条${listing.district}真实房源，欢迎私信或看图咨询：`,
      listing
    );
    setShowSharePicker(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 pb-24">
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr] min-h-[72vh]">
        {/* 左侧群列表 */}
        <div
          className={`border-r border-slate-200/80 flex flex-col ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="px-4 py-3.5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">厦门各区租房群</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              岛内外分区直租交流，禁止中介推A看B
            </p>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {groups.map((grp) => {
              const isSelected = activeGroup?.id === grp.id;
              const lastMsg = grp.messages[grp.messages.length - 1];
              return (
                <div
                  key={grp.id}
                  onClick={() => {
                    setSelectedGroupId(grp.id);
                    setMobileShowChat(true);
                  }}
                  className={`p-3.5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {grp.name}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {grp.district} · {grp.zone} · {grp.memberCount}人
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleJoin(grp.id);
                      }}
                      className={`h-8 px-2.5 rounded-lg text-xs font-medium shrink-0 flex items-center gap-1 transition-colors ${
                        grp.joined
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-teal-700 text-white hover:bg-teal-800'
                      }`}
                    >
                      {grp.joined ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>已加入</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>加入</span>
                        </>
                      )}
                    </button>
                  </div>

                  {lastMsg && (
                    <p className="text-xs text-slate-500 mt-2 truncate">
                      {lastMsg.senderName}：{lastMsg.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 右侧群聊窗口 */}
        <div
          className={`flex flex-col h-[74vh] md:h-auto ${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          }`}
        >
          {activeGroup ? (
            <>
              {/* 群顶部信息 */}
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="返回群列表"
                    className="md:hidden w-9 h-9 -ml-1.5 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {activeGroup.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {activeGroup.description}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleJoin(activeGroup.id)}
                  className={`h-9 px-3 rounded-lg text-xs font-medium shrink-0 ${
                    activeGroup.joined
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-teal-700 text-white'
                  }`}
                >
                  {activeGroup.joined ? '已加群' : '加入群聊'}
                </button>
              </div>

              {/* 聊天内容区 */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F8FAFB]">
                {activeGroup.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.isOwn ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div className="text-[11px] text-slate-400 mb-1 px-1 tabular-nums">
                      {msg.senderName} · {msg.createdAt}
                    </div>
                    <div
                      className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.isOwn
                          ? 'bg-teal-700 text-white rounded-tr-sm'
                          : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-sm'
                      }`}
                    >
                      <p>{msg.text}</p>
                      {msg.attachedListingId && msg.attachedListingTitle && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenListingById(msg.attachedListingId!)
                          }
                          className={`mt-2 w-full text-left rounded-xl p-2.5 border flex items-center gap-2.5 transition-colors ${
                            msg.isOwn
                              ? 'bg-teal-800/70 border-teal-500/40 text-white hover:bg-teal-800'
                              : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <Home className="w-4 h-4 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold truncate">
                              {msg.attachedListingTitle}
                            </div>
                            {msg.attachedListingPrice && (
                              <div className="text-[11px] opacity-85 tabular-nums mt-0.5">
                                ¥{msg.attachedListingPrice}/月 · 点击查看详情
                              </div>
                            )}
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* 分享房源浮层 */}
              {showSharePicker && (
                <div className="border-t border-slate-200 bg-slate-50 p-3 space-y-2 max-h-44 overflow-y-auto shrink-0">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>选择我发布的房源发到群里</span>
                    <button
                      type="button"
                      onClick={() => setShowSharePicker(false)}
                      className="text-teal-700 font-medium"
                    >
                      关闭
                    </button>
                  </div>
                  {ownListings.length === 0 ? (
                    <p className="text-xs text-slate-400 py-1">
                      你还没有发布过帖子，发布后即可一键分享到租房群。
                    </p>
                  ) : (
                    ownListings.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => handleShareListing(l)}
                        className="w-full text-left bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs hover:border-teal-600 flex items-center justify-between gap-2"
                      >
                        <span className="font-medium text-slate-800 truncate">
                          {l.title}
                        </span>
                        <span className="text-teal-700 shrink-0">发送</span>
                      </button>
                    ))
                  )}
                </div>
              )}

              {/* 输入框 */}
              <form
                onSubmit={handleSend}
                className="p-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setShowSharePicker((v) => !v)}
                  className="h-11 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 shrink-0 whitespace-nowrap"
                >
                  发房源
                </button>
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder={
                    activeGroup.joined
                      ? '在群里发消息（求租、拼房、问通勤）...'
                      : '发言将自动加入该租房群...'
                  }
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
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              请选择左侧厦门租房群
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
