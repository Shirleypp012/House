import React, { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle, Send, Home } from 'lucide-react';
import { PrivateConversation } from '../types';

interface MessagesViewProps {
  conversations: PrivateConversation[];
  activeConversationId: string | null;
  onSelectConversation: (convId: string) => void;
  onSendMessage: (convId: string, text: string) => void;
  onOpenListingById: (listingId: string) => void;
}

const QUICK_REPLIES = [
  '请问房子还在吗？',
  '今天下班后方便看房吗？',
  '水电物业怎么算？支持押一付一吗？',
];

export const MessagesView: React.FC<MessagesViewProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onSendMessage,
  onOpenListingById,
}) => {
  const [mobileShowChat, setMobileShowChat] = useState(
    Boolean(activeConversationId)
  );
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    if (activeConversationId) {
      setMobileShowChat(true);
    }
  }, [activeConversationId]);

  const currentConv =
    conversations.find((c) => c.id === activeConversationId) ??
    conversations[0] ??
    null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentConv) return;
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(currentConv.id, trimmed);
    setInputText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 pb-24">
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr] min-h-[72vh]">
        {/* 左侧对话列表 */}
        <div
          className={`border-r border-slate-200/80 flex flex-col ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="px-4 py-3.5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">我的私信</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              与厦门房东、转租客一对一直接沟通
            </p>
          </div>

          {conversations.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              暂无私信记录，在房源详情点击“私信联系房东”即可开启对话。
            </div>
          ) : (
            <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
              {conversations.map((conv) => {
                const selected = currentConv?.id === conv.id;
                const last = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      setMobileShowChat(true);
                    }}
                    className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                      selected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-teal-700 text-white font-semibold text-sm flex items-center justify-center shrink-0">
                      {conv.peerName.slice(0, 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {conv.peerName}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                          {conv.updatedAt}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-xs text-slate-500 truncate">
                          {last?.text ?? '开启新对话'}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-medium tabular-nums flex items-center justify-center shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 右侧私信聊天区 */}
        <div
          className={`flex flex-col h-[74vh] md:h-auto ${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          }`}
        >
          {currentConv ? (
            <>
              {/* 顶部对象栏 */}
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="返回私信列表"
                    className="md:hidden w-9 h-9 -ml-1.5 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {currentConv.peerName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {currentConv.district}
                      {currentConv.listingTitle
                        ? ` · 咨询房源：${currentConv.listingTitle}`
                        : ''}
                    </div>
                  </div>
                </div>

                {currentConv.listingId && (
                  <button
                    type="button"
                    onClick={() => onOpenListingById(currentConv.listingId!)}
                    className="h-9 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>看原帖</span>
                  </button>
                )}
              </div>

              {/* 消息流 */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFB]">
                {currentConv.messages.map((m) => {
                  const isMe = m.senderId === 'me';
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        isMe ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          isMe
                            ? 'bg-teal-700 text-white rounded-tr-sm'
                            : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-sm'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1 tabular-nums">
                        {m.createdAt}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 快捷问候条 */}
              <div className="px-3 pt-2 pb-1 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => onSendMessage(currentConv.id, qr)}
                    className="h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-xs text-slate-600 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {qr}
                  </button>
                ))}
              </div>

              {/* 发送输入框 */}
              <form
                onSubmit={handleSubmit}
                className="p-3 bg-white flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="发送私信，注意核实房产证或原租约..."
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
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <MessageCircle className="w-10 h-10 mb-2 text-slate-300" />
              <p className="text-sm">选择左侧联系人开始私信</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
