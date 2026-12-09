import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  Bell,
  CheckCircle2,
  Users,
  MessageSquare,
  Heart,
  TrendingUp,
  Check,
  ChevronRight
} from 'lucide-react';

export default function NotificationsView() {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    navigateToWorkspace,
    setActiveTab,
    users
  } = useApp();

  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  const filtered = (notifications || []).filter(n => {
    if (filter === 'unread') return !n.read;
    return true;
  });

  const getIcon = (type) => {
    switch (type) {
      case 'join_request':
        return <Users size={16} className="text-zinc-900 dark:text-white" />;
      case 'comment':
        return <MessageSquare size={16} className="text-zinc-900 dark:text-white" />;
      case 'like':
        return <Heart size={16} className="text-zinc-900 dark:text-white fill-zinc-900 dark:fill-white" />;
      case 'milestone':
        return <TrendingUp size={16} className="text-zinc-900 dark:text-white" />;
      default:
        return <Bell size={16} className="text-zinc-900 dark:text-white" />;
    }
  };

  const handleNotificationClick = (notif) => {
    markNotificationAsRead(notif.id);
    if (notif.actionUrl === 'workspace') {
      setActiveTab('collaboration');
    } else if (notif.actionUrl === 'feed') {
      setActiveTab('home');
    }
  };

  return (
    <div className="w-full pb-20">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#15202B]/95 backdrop-blur border-b border-[#E1E8ED] dark:border-[#38444D] px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg md:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center space-x-2">
              <Bell size={20} />
              <span>Notifications</span>
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Activity on your AIET ideas, team requests, and milestones
            </p>
          </div>

          <button
            onClick={markAllNotificationsAsRead}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-800 dark:text-zinc-200 transition-colors flex items-center space-x-1"
          >
            <Check size={13} />
            <span>Mark all read</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-2 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70 mt-3 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
              filter === 'all'
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'text-zinc-500 hover:text-black dark:hover:text-white'
            }`}
          >
            All Activity ({(notifications || []).length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
              filter === 'unread'
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'text-zinc-500 hover:text-black dark:hover:text-white'
            }`}
          >
            Unread ({(notifications || []).filter(n => !n.read).length})
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {filtered.length > 0 ? (
          filtered.map((notif) => {
            const actor = users.find(u => u.id === notif.actorId);
            return (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-4 md:p-5 flex items-start space-x-3.5 cursor-pointer transition-colors ${
                  !notif.read
                    ? 'bg-zinc-50/80 dark:bg-zinc-950/60 font-medium'
                    : 'hover:bg-zinc-50/40 dark:hover:bg-zinc-950/30'
                }`}
              >
                {/* Icon Badge */}
                <div className="w-10 h-10 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-center shrink-0">
                  {getIcon(notif.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-xs md:text-sm text-zinc-950 dark:text-zinc-50">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {new Date(notif.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed mb-1.5">
                    <span className="font-bold text-zinc-900 dark:text-white">{notif.actorName}</span>{' '}
                    ({notif.actorCourse}) — {notif.message}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="font-mono text-zinc-400">Target: {notif.targetTitle}</span>
                    <span className="font-bold text-zinc-900 dark:text-white flex items-center space-x-0.5 hover:underline">
                      <span>View details</span>
                      <ChevronRight size={12} />
                    </span>
                  </div>
                </div>

                {!notif.read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-black dark:bg-white shrink-0 mt-1" />
                )}
              </div>
            );
          })
        ) : (
          <div className="py-16 text-center text-zinc-500 text-xs space-y-2">
            <Bell size={28} className="mx-auto text-zinc-400 dark:text-zinc-600" />
            <p className="font-bold">No notifications to display</p>
            <p className="text-[11px] text-zinc-400">You're all caught up with your AIET project updates.</p>
          </div>
        )}
      </div>
    </div>
  );
}
