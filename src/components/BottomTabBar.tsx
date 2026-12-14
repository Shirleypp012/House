import React from 'react';
import { Home, Users, Plus, MessageCircle, User } from 'lucide-react';
import { MainTab } from '../types';

interface BottomTabBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onOpenPublish: () => void;
  unreadMessagesCount: number;
  unreadMentionsCount: number;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenPublish,
  unreadMessagesCount,
  unreadMentionsCount,
}) => {
  return (
    <nav
      aria-label="主导航"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 pb-safe"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-5 items-end h-[58px] px-1">
        {/* 1. 首页 */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors duration-150 ${
            activeTab === 'home'
              ? 'text-teal-700 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home
            className="w-[21px] h-[21px]"
            strokeWidth={activeTab === 'home' ? 2.3 : 1.8}
          />
          <span className="text-[11px] mt-0.5 whitespace-nowrap">首页</span>
        </button>

        {/* 2. 租房群 */}
        <button
          type="button"
          onClick={() => onSelectTab('groups')}
          className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors duration-150 ${
            activeTab === 'groups'
              ? 'text-teal-700 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users
            className="w-[21px] h-[21px]"
            strokeWidth={activeTab === 'groups' ? 2.3 : 1.8}
          />
          <span className="text-[11px] mt-0.5 whitespace-nowrap">租房群</span>
        </button>

        {/* 3. 发布 (图标最大) */}
        <div className="flex flex-col items-center justify-end h-full pb-1">
          <button
            type="button"
            onClick={onOpenPublish}
            aria-label="发布房源帖子"
            className="group flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-2xl"
          >
            <span className="flex items-center justify-center w-12 h-12 -mt-5 rounded-full bg-teal-700 text-white shadow-md shadow-teal-900/20 group-hover:bg-teal-800 group-active:scale-95 transition-all duration-150 ring-4 ring-white">
              <Plus className="w-7 h-7" strokeWidth={2.5} />
            </span>
            <span className="text-[11px] font-semibold text-teal-800 mt-0.5 whitespace-nowrap">
              发布
            </span>
          </button>
        </div>

        {/* 4. 私信 */}
        <button
          type="button"
          onClick={() => onSelectTab('messages')}
          className={`relative flex flex-col items-center justify-center h-full min-h-[44px] transition-colors duration-150 ${
            activeTab === 'messages'
              ? 'text-teal-700 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <MessageCircle
              className="w-[21px] h-[21px]"
              strokeWidth={activeTab === 'messages' ? 2.3 : 1.8}
            />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-medium tabular-nums flex items-center justify-center">
                {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
              </span>
            )}
          </div>
          <span className="text-[11px] mt-0.5 whitespace-nowrap">私信</span>
        </button>

        {/* 5. 我的 */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`relative flex flex-col items-center justify-center h-full min-h-[44px] transition-colors duration-150 ${
            activeTab === 'profile'
              ? 'text-teal-700 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <User
              className="w-[21px] h-[21px]"
              strokeWidth={activeTab === 'profile' ? 2.3 : 1.8}
            />
            {unreadMentionsCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-medium tabular-nums flex items-center justify-center">
                {unreadMentionsCount}
              </span>
            )}
          </div>
          <span className="text-[11px] mt-0.5 whitespace-nowrap">我的</span>
        </button>
      </div>
    </nav>
  );
};
