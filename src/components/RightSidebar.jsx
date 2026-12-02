import React from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  Search,
  TrendingUp,
  Users,
  Compass,
  RotateCcw,
  Sparkles,
  MapPin,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  Filter,
  Sun,
  Moon
} from 'lucide-react';

export default function RightSidebar() {
  const {
    searchQuery,
    setSearchQuery,
    trendingTags,
    setSelectedTagFilter,
    selectedTagFilter,
    setSelectedCourseFilter,
    setActiveTab,
    users,
    currentUser,
    startConversationWith,
    navigateToProfile,
    switchUser,
    resetDemoData,
    courses,
    theme,
    toggleTheme
  } = useApp();

  const handleTagClick = (tag) => {
    if (selectedTagFilter === tag) {
      setSelectedTagFilter(null);
    } else {
      setSelectedTagFilter(tag);
      setActiveTab('feed');
    }
  };

  // Suggest students other than the current user
  const suggestedCollaborators = users
    .filter(u => u.id !== currentUser?.id)
    .slice(0, 4);

  return (
    <aside className="hidden xl:flex flex-col w-80 lg:w-84 shrink-0 border-l border-zinc-200 dark:border-zinc-800 h-screen sticky top-0 px-4 py-5 overflow-y-auto space-y-5 bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 z-20">
      {/* Search Input */}
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search ideas, skills, branches..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            Clear
          </button>
        )}
      </div>

      {/* AIET Mijar Innovation Hub Card */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-xs font-bold tracking-tight text-zinc-900 dark:text-white">
            <MapPin size={14} className="text-zinc-700 dark:text-zinc-300" />
            <span>AIET Mijar Innovation Hub</span>
          </div>
          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
            Moodbidri
          </span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Alva’s Institute of Engineering & Technology brings together 11 undergraduate and graduate branches under one roof to build real-world, interdisciplinary solutions.
        </p>
        <div className="pt-1 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 border-t border-zinc-200/70 dark:border-zinc-800/80">
          <span>11 Departments Active</span>
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">VTU Affiliated</span>
        </div>
      </div>

      {/* Trending Topics & Tech */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-bold text-zinc-900 dark:text-white">
            <TrendingUp size={15} />
            <span>Trending in Mijar</span>
          </div>
          {selectedTagFilter && (
            <button
              onClick={() => setSelectedTagFilter(null)}
              className="text-[10px] text-zinc-500 hover:underline"
            >
              Reset Tag
            </button>
          )}
        </div>

        <div className="space-y-2">
          {trendingTags.length === 0 ? (
            <p className="text-xs text-zinc-500">No trending tags yet. Publish an idea to start a trend.</p>
          ) : (
            trendingTags.map((item) => {
              const isSelected = selectedTagFilter === item.tag;
              return (
                <div
                  key={item.tag}
                  onClick={() => handleTagClick(item.tag)}
                  className={`p-2 rounded-xl cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-semibold'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200'
                  }`}
                >
                  <div className="text-xs font-medium tracking-tight">{item.tag}</div>
                  <span className={`text-[11px] font-mono font-medium ${isSelected ? 'text-zinc-200 dark:text-zinc-800' : 'text-zinc-400'}`}>
                    {item.count} {item.count === 1 ? 'post' : 'posts'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Suggested Collaborators from other branches */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-bold text-zinc-900 dark:text-white">
            <Users size={15} />
            <span>Cross-Branch Collaborators</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {suggestedCollaborators.map((student) => (
            <div
              key={student.id}
              className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <div
                  onClick={() => navigateToProfile(student.id)}
                  className="flex items-center space-x-2 cursor-pointer min-w-0"
                >
                  <Avatar user={student} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate hover:underline">
                      {student.name}
                    </p>
                    <p className="text-[10px] text-zinc-500 truncate">
                      @{student.username}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => startConversationWith(student.id)}
                  className="px-2 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-bold hover:opacity-90 transition-opacity flex items-center space-x-1 shrink-0"
                  title={`Send private message to ${student.name}`}
                >
                  <MessageCircle size={11} />
                  <span>Message</span>
                </button>
              </div>

              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
                {student.course} • {student.year}
              </div>

              <div className="flex flex-wrap gap-1">
                {student.skills.slice(0, 3).map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </aside>
  );
}
