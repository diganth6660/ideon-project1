import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  Home,
  Compass,
  Search,
  GraduationCap,
  FolderKanban,
  MessageSquare,
  Bell,
  Bookmark,
  User,
  Settings,
  Feather,
  Sun,
  Moon,
  LogIn,
  LogOut,
  ShieldAlert
} from 'lucide-react';

export default function Navigation() {
  const navigate = useNavigate();
  const {
    activeTab,
    setActiveTab,
    currentUser,
    logout,
    setShowAuthModal,
    setShowCreateIdeaModal,
    theme,
    toggleTheme,
    conversations,
    notifications,
    setSelectedCourseFilter,
    setSelectedTagFilter,
    ideas
  } = useApp();

  const totalUnreadMessages = (conversations || []).reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  const unreadNotificationsCount = (notifications || []).filter(n => !n.read).length;
  const bookmarkedCount = (ideas || []).filter(i => i.bookmarkedByMe).length;

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : null },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: totalUnreadMessages > 0 ? totalUnreadMessages : null },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, badge: bookmarkedCount > 0 ? bookmarkedCount : null },
    { id: 'courses', label: 'Courses', icon: GraduationCap, badge: '11' },
    { id: 'collaboration', label: 'Projects', icon: FolderKanban },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'Admin Cell', icon: ShieldAlert }] : [])
  ];

  const handleNavClick = (id) => {
    if (id === 'home') {
      setSelectedCourseFilter(null);
      setSelectedTagFilter(null);
    }
    if (id === 'search') {
      navigate('/explore');
      setTimeout(() => {
        const el = document.getElementById('ideon-global-search');
        if (el) el.focus();
      }, 60);
      return;
    }
    setActiveTab(id);
  };

  return (
    <>
      {/* Desktop & Tablet Left Sidebar */}
      <aside className="hidden md:flex flex-col w-20 lg:w-64 shrink-0 border-r border-[#E1E8ED] dark:border-[#38444D] h-screen sticky top-0 bg-white dark:bg-[#15202B] px-2 lg:px-4 py-4 select-none z-30">
        {/* Brand / Logo + Theme Toggle */}
        <div className="flex items-center justify-center lg:justify-between mb-4 px-1 lg:px-2">
          <div
            onClick={() => handleNavClick('home')}
            className="cursor-pointer group flex items-center space-x-2.5"
          >
            <div className="w-9 h-9 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center font-black text-lg shadow-xs transition-transform group-hover:scale-105">
              I
            </div>
            <div className="hidden lg:block">
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-lg tracking-tight text-[#14171A] dark:text-white">
                  IDEON
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#E8F5FE] dark:bg-[#192734] text-[#1DA1F2] border border-[#1DA1F2]/30">
                  AIET
                </span>
              </div>
              <p className="text-[11px] text-[#657786] dark:text-[#8899A6] leading-tight">
                AIET Mijar Network
              </p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="hidden lg:flex p-2 rounded-full border border-[#E1E8ED] dark:border-[#38444D] hover:bg-[#E8F5FE] dark:hover:bg-[#192734] text-[#657786] dark:text-[#8899A6] hover:text-[#1DA1F2] transition-colors"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        {/* Tablet theme button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="lg:hidden mx-auto mb-3 p-2 rounded-full border border-[#E1E8ED] dark:border-[#38444D] hover:bg-[#E8F5FE] dark:hover:bg-[#192734] text-[#1DA1F2]"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Nav Links */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto pr-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={item.label}
                className={`w-full flex items-center justify-center lg:justify-between px-3 py-2.5 rounded-full text-sm transition-colors ${
                  isActive
                    ? 'bg-[#E8F5FE] dark:bg-[#192734] text-[#1DA1F2] font-bold'
                    : 'text-[#14171A] dark:text-[#F5F8FA] hover:bg-[#F5F8FA] dark:hover:bg-[#192734] hover:text-[#1DA1F2] font-medium'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <Icon size={19} strokeWidth={isActive ? 2.4 : 1.9} />
                  <span className="hidden lg:inline">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="hidden lg:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-[#1DA1F2] text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3">
            <button
              onClick={() => setShowCreateIdeaModal(true)}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 lg:px-4 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-sm shadow-xs transition-colors"
              title="Post an Idea"
            >
              <Feather size={18} />
              <span className="hidden lg:inline">Post an Idea</span>
            </button>
          </div>
        </nav>

        {/* User Card at Bottom */}
        <div className="pt-3 mt-auto border-t border-[#E1E8ED] dark:border-[#38444D]">
          {currentUser ? (
            <div className="p-2 rounded-xl hover:bg-[#F5F8FA] dark:hover:bg-[#192734] transition-colors">
              <div
                onClick={() => navigate(`/profile/${currentUser.username}`)}
                className="flex items-center justify-center lg:justify-start space-x-2.5 cursor-pointer min-w-0 mb-2"
              >
                <Avatar user={currentUser} size="sm" />
                <div className="hidden lg:block min-w-0">
                  <p className="font-bold text-xs text-[#14171A] dark:text-white truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-[#657786] dark:text-[#8899A6] truncate">
                    @{currentUser.username}
                  </p>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center space-x-1.5 text-[11px] font-semibold py-1.5 px-2 rounded-full border border-[#E1E8ED] dark:border-[#38444D] hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 text-[#657786] dark:text-[#8899A6] transition-colors"
                title="Sign Out"
              >
                <LogOut size={12} />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-full border border-[#1DA1F2] text-[#1DA1F2] hover:bg-[#E8F5FE] dark:hover:bg-[#192734] font-bold text-xs transition-colors"
            >
              <LogIn size={15} />
              <span className="hidden lg:inline">Sign In</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-2.5 bg-white dark:bg-[#15202B] border-b border-[#E1E8ED] dark:border-[#38444D] sticky top-0 z-40">
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center space-x-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center font-black text-base">
            I
          </div>
          <span className="font-extrabold text-base tracking-tight text-[#14171A] dark:text-white">
            IDEON
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-full border border-[#E1E8ED] dark:border-[#38444D] text-[#1DA1F2]"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => setShowCreateIdeaModal(true)}
            className="px-3 py-1.5 rounded-full bg-[#1DA1F2] text-white font-bold text-xs flex items-center space-x-1"
          >
            <Feather size={14} />
            <span>Post</span>
          </button>
          {currentUser ? (
            <div onClick={() => navigate(`/profile/${currentUser.username}`)} className="cursor-pointer">
              <Avatar user={currentUser} size="sm" />
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-3 py-1.5 rounded-full border border-[#1DA1F2] text-[#1DA1F2] text-xs font-bold"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-[#15202B]/95 backdrop-blur border-t border-[#E1E8ED] dark:border-[#38444D] px-1 py-1.5 flex items-center justify-around z-40">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'explore', label: 'Explore', icon: Compass },
          { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotificationsCount > 0 },
          { id: 'messages', label: 'Messages', icon: MessageSquare, badge: totalUnreadMessages > 0 },
          { id: 'collaboration', label: 'Projects', icon: FolderKanban },
          { id: 'profile', label: 'Profile', icon: User }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg relative ${
                isActive ? 'text-[#1DA1F2] font-bold' : 'text-[#657786] dark:text-[#8899A6]'
              }`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.4 : 1.8} />
              <span className="text-[10px] mt-0.5 truncate max-w-[54px]">{item.label}</span>
              {item.badge && (
                <span className="absolute top-0.5 right-1.5 w-2 h-2 rounded-full bg-[#1DA1F2]" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
