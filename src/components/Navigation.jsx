import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  Home,
  Compass,
  GraduationCap,
  FolderKanban,
  MessageSquare,
  Bell,
  User,
  Settings,
  PlusCircle,
  Sun,
  Moon,
  Sparkles,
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
    theme,
    toggleTheme,
    conversations,
    notifications,
    setSelectedCourseFilter,
    setSelectedTagFilter
  } = useApp();

  const totalUnreadMessages = (conversations || []).reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  const unreadNotificationsCount = (notifications || []).filter(n => !n.read).length;

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'courses', label: 'Courses', icon: GraduationCap, badge: '11' },
    { id: 'collaboration', label: 'Collaboration', icon: FolderKanban },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: totalUnreadMessages > 0 ? totalUnreadMessages : null },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : null },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'Admin Cell', icon: ShieldAlert }] : [])
  ];

  const handleNavClick = (id) => {
    if (id === 'home') {
      setSelectedCourseFilter(null);
      setSelectedTagFilter(null);
    }
    setActiveTab(id);
  };

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 shrink-0 border-r border-zinc-200 dark:border-zinc-800 h-screen sticky top-0 bg-white dark:bg-black px-4 py-5 select-none z-30">
        {/* Brand / Logo */}
        <div className="flex items-center justify-between mb-6 px-2">
          <div
            onClick={() => handleNavClick('home')}
            className="cursor-pointer group flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-xl tracking-tighter shadow-sm transition-transform group-hover:scale-105">
              I
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight text-zinc-900 dark:text-white">
                  IDEON
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                  AIET
                </span>
              </div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate leading-tight">
                Mijar, Moodbidri
              </p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>

        {/* Tagline Banner */}
        <div className="mb-5 px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800">
          <div className="flex items-center space-x-1.5 text-zinc-900 dark:text-zinc-200 font-semibold text-xs mb-0.5">
            <Sparkles size={13} className="text-zinc-700 dark:text-zinc-300" />
            <span>Alva's Innovation Cell</span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 italic">
            “One Idea Can Change Everything.”
          </p>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all text-left ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-zinc-700 text-white dark:bg-zinc-300 dark:text-black'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3">
            <button
              onClick={() => navigate('/create')}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-sm shadow hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-[0.98]"
            >
              <PlusCircle size={18} />
              <span>Post an Idea</span>
            </button>
          </div>
        </nav>

        {/* User Card at Bottom */}
        <div className="pt-4 mt-auto border-t border-zinc-200 dark:border-zinc-800">
          {currentUser ? (
            <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
              <div
                onClick={() => navigate(`/profile/${currentUser.username}`)}
                className="flex items-center space-x-2.5 cursor-pointer min-w-0 mb-2"
              >
                <Avatar user={currentUser} size="sm" />
                <div className="min-w-0">
                  <p className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    @{currentUser.username}
                  </p>
                </div>
              </div>
              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate mb-2 px-0.5">
                {currentUser.course} ({currentUser.year})
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center space-x-1.5 text-[11px] font-semibold py-1.5 px-2 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors"
              >
                <LogOut size={12} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white font-bold text-xs transition-colors"
            >
              <LogIn size={15} />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-black border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-40">
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center space-x-2.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-base">
            I
          </div>
          <div>
            <span className="font-black text-base tracking-tight text-zinc-900 dark:text-white">
              IDEON
            </span>
            <span className="ml-1.5 text-[9px] uppercase font-bold px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              AIET Mijar
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => navigate('/create')}
            className="p-2 rounded-lg bg-black dark:bg-white text-white dark:text-black font-semibold text-xs flex items-center space-x-1"
          >
            <PlusCircle size={16} />
            <span className="hidden sm:inline">Post Idea</span>
          </button>
          {currentUser ? (
            <div onClick={() => navigate('/settings')} className="cursor-pointer">
              <Avatar user={currentUser} size="sm" />
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-bold"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-black/95 backdrop-blur border-t border-zinc-200 dark:border-zinc-800 px-1 py-1.5 flex items-center justify-around z-40">
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg relative ${
                isActive ? 'text-zinc-950 dark:text-white font-bold' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.5 : 1.8} />
              <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[54px]">
                {item.label.split(' ')[0]}
              </span>
              {item.badge && (
                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-black dark:bg-white" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
