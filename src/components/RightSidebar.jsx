import React from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  Search,
  TrendingUp,
  Users,
  MessageCircle,
  Heart,
  GraduationCap,
  Flame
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
    ideas,
    courses,
    currentUser,
    startConversationWith,
    navigateToProfile,
    navigateToIdea
  } = useApp();

  const handleTagClick = (tag) => {
    if (selectedTagFilter === tag) {
      setSelectedTagFilter(null);
    } else {
      setSelectedTagFilter(tag);
      setActiveTab('home');
    }
  };

  const suggestedCollaborators = (users || [])
    .filter(u => u.id !== currentUser?.id)
    .slice(0, 4);

  const popularIdeas = [...(ideas || [])]
    .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    .slice(0, 3);

  const recommendedCourses = (courses || []).slice(0, 4);

  return (
    <aside className="hidden xl:flex flex-col w-80 shrink-0 h-screen sticky top-0 px-4 py-3 overflow-y-auto space-y-4 bg-[#E6ECF0] dark:bg-[#10171E] text-[#14171A] dark:text-[#F5F8FA] z-20">
      {/* Search IDEON */}
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657786] dark:text-[#8899A6]"
        />
        <input
          id="ideon-global-search"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search IDEON"
          className="w-full pl-9 pr-12 py-2 rounded-full text-xs bg-white dark:bg-[#192734] text-[#14171A] dark:text-[#F5F8FA] border border-[#E1E8ED] dark:border-[#38444D] placeholder-[#657786] dark:placeholder-[#8899A6] focus:outline-none focus:border-[#1DA1F2] transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#1DA1F2] hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Trending Topics & Hashtags */}
      <div className="rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-extrabold text-[#14171A] dark:text-white">
            <TrendingUp size={15} className="text-[#1DA1F2]" />
            <span>Trends for you</span>
          </div>
          {selectedTagFilter && (
            <button
              onClick={() => setSelectedTagFilter(null)}
              className="text-[11px] font-semibold text-[#1DA1F2] hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="divide-y divide-[#E1E8ED] dark:divide-[#38444D]">
          {trendingTags.length === 0 ? (
            <p className="p-3.5 text-xs text-[#657786] dark:text-[#8899A6]">
              No trending hashtags yet.
            </p>
          ) : (
            trendingTags.slice(0, 6).map((item) => {
              const isSelected = selectedTagFilter === item.tag;
              return (
                <button
                  key={item.tag}
                  onClick={() => handleTagClick(item.tag)}
                  className={`w-full px-3.5 py-2.5 text-left transition-colors flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#E8F5FE] dark:bg-[#192734]'
                      : 'hover:bg-[#F5F8FA] dark:hover:bg-[#192734]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-[#1DA1F2]">{item.tag}</div>
                    <div className="text-[11px] text-[#657786] dark:text-[#8899A6]">
                      {item.count} {item.count === 1 ? 'idea' : 'ideas'}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Suggested Students / Who to collaborate with */}
      <div className="rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center space-x-2 text-xs font-extrabold text-[#14171A] dark:text-white">
          <Users size={15} className="text-[#1DA1F2]" />
          <span>Suggested Collaborators</span>
        </div>

        <div className="divide-y divide-[#E1E8ED] dark:divide-[#38444D]">
          {suggestedCollaborators.map((student) => (
            <div
              key={student.id}
              className="px-3.5 py-2.5 hover:bg-[#F5F8FA] dark:hover:bg-[#192734] transition-colors flex items-center justify-between gap-2"
            >
              <div
                onClick={() => navigateToProfile(student.id)}
                className="flex items-center space-x-2.5 cursor-pointer min-w-0"
              >
                <Avatar user={student} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14171A] dark:text-white truncate hover:underline">
                    {student.name}
                  </p>
                  <p className="text-[11px] text-[#657786] dark:text-[#8899A6] truncate">
                    @{student.username} · {student.course?.split(' ')[0]}
                  </p>
                </div>
              </div>

              <button
                onClick={() => startConversationWith(student.id)}
                className="px-2.5 py-1 rounded-full border border-[#1DA1F2] text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white text-[11px] font-bold transition-colors flex items-center space-x-1 shrink-0"
                title={`Message ${student.name}`}
              >
                <MessageCircle size={11} />
                <span>Connect</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Ideas */}
      <div className="rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center space-x-2 text-xs font-extrabold text-[#14171A] dark:text-white">
          <Flame size={15} className="text-[#1DA1F2]" />
          <span>Popular Ideas</span>
        </div>

        <div className="divide-y divide-[#E1E8ED] dark:divide-[#38444D]">
          {popularIdeas.length === 0 ? (
            <p className="p-3.5 text-xs text-[#657786] dark:text-[#8899A6]">No ideas yet.</p>
          ) : (
            popularIdeas.map((idea) => (
              <button
                key={idea.id}
                onClick={() => navigateToIdea(idea.id)}
                className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F8FA] dark:hover:bg-[#192734] transition-colors space-y-1"
              >
                <p className="text-xs font-bold text-[#14171A] dark:text-white line-clamp-1">
                  {idea.title}
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#657786] dark:text-[#8899A6]">
                  <span className="truncate">{idea.course}</span>
                  <span className="flex items-center space-x-1 text-[#1DA1F2] font-semibold shrink-0 ml-2">
                    <Heart size={11} />
                    <span>{idea.likesCount || 0}</span>
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Recommended Courses */}
      <div className="rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-extrabold text-[#14171A] dark:text-white">
            <GraduationCap size={15} className="text-[#1DA1F2]" />
            <span>AIET Departments</span>
          </div>
          <button
            onClick={() => setActiveTab('courses')}
            className="text-[11px] font-semibold text-[#1DA1F2] hover:underline"
          >
            View all
          </button>
        </div>

        <div className="divide-y divide-[#E1E8ED] dark:divide-[#38444D]">
          {recommendedCourses.map((course) => (
            <button
              key={course.id || course.name}
              onClick={() => {
                setSelectedCourseFilter(course.name);
                setActiveTab('home');
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#F5F8FA] dark:hover:bg-[#192734] transition-colors flex items-center justify-between text-xs"
            >
              <span className="font-medium text-[#14171A] dark:text-[#F5F8FA] truncate">
                {course.name}
              </span>
              <span className="text-[10px] font-bold text-[#1DA1F2] shrink-0 ml-2">Filter</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
