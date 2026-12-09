import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import IdeaCard from './IdeaCard';
import Avatar from './Avatar';
import {
  Filter,
  X,
  Columns,
  LayoutList,
  Feather,
  Flame,
  Users2,
  Bell,
  MessageSquare,
  GraduationCap,
  Bookmark,
  Sparkles
} from 'lucide-react';

export default function FeedView({ bookmarksOnly = false }) {
  const {
    ideas,
    notifications,
    conversations,
    currentUser,
    feedFilterMode,
    setFeedFilterMode,
    selectedCourseFilter,
    setSelectedCourseFilter,
    selectedTagFilter,
    setSelectedTagFilter,
    searchQuery,
    setSearchQuery,
    setShowCreateIdeaModal,
    setShowAuthModal,
    createIdea,
    viewMode,
    toggleViewMode,
    navigateToIdea,
    navigateToWorkspace,
    setActiveTab,
    setActiveConversationId
  } = useApp();

  const [selectedStage, setSelectedStage] = useState('all');

  // Inline Classic Twitter Quick Composer state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickBody, setQuickBody] = useState('');
  const [postingQuick, setPostingQuick] = useState(false);

  const handleQuickPost = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    if (!quickTitle.trim() || !quickBody.trim()) return;
    setPostingQuick(true);
    try {
      await createIdea({
        title: quickTitle.trim(),
        problem: quickBody.trim(),
        solution: quickBody.trim(),
        course: currentUser.course || 'Computer Science & Engineering',
        stage: 'Idea Phase',
        tags: ['#AIET'],
        skillsNeeded: [],
        lookingForCollaborators: true
      });
      setQuickTitle('');
      setQuickBody('');
    } finally {
      setPostingQuick(false);
    }
  };

  // Filter ideas
  const filteredIdeas = ideas.filter(idea => {
    if (bookmarksOnly && !idea.bookmarkedByMe) return false;
    if (!bookmarksOnly) {
      if (feedFilterMode === 'collaborators' && !idea.lookingForCollaborators) return false;
      if (feedFilterMode === 'my-branch' && (!currentUser || idea.course !== currentUser.course)) return false;
      if (selectedCourseFilter && idea.course !== selectedCourseFilter) return false;
      if (selectedTagFilter) {
        const cleanTag = selectedTagFilter.replace('#', '').toLowerCase();
        const hasTag = (idea.tags || []).some(t => t.toLowerCase().includes(cleanTag));
        if (!hasTag) return false;
      }
      if (selectedStage !== 'all' && idea.stage !== selectedStage) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = idea.title.toLowerCase().includes(q);
      const matchProblem = idea.problem.toLowerCase().includes(q);
      const matchSolution = idea.solution.toLowerCase().includes(q);
      const matchCourse = idea.course.toLowerCase().includes(q);
      const matchTags = (idea.tags || []).some(t => t.toLowerCase().includes(q));
      const matchSkills = (idea.skillsNeeded || []).some(s => s.toLowerCase().includes(q));
      if (!matchTitle && !matchProblem && !matchSolution && !matchCourse && !matchTags && !matchSkills) {
        return false;
      }
    }
    return true;
  });

  const trendingIdeas = [...ideas].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
  const collabIdeas = ideas.filter(i => i.lookingForCollaborators);

  const clearAllFilters = () => {
    setSelectedCourseFilter(null);
    setSelectedTagFilter(null);
    setSelectedStage('all');
    setSearchQuery('');
    setFeedFilterMode('all');
  };

  const hasActiveFilters =
    !bookmarksOnly &&
    (selectedCourseFilter || selectedTagFilter || selectedStage !== 'all' || searchQuery || feedFilterMode !== 'all');

  // TweetDeck Multi-Column View (Desktop lg+ when viewMode === 'deck' and not bookmarks)
  if (viewMode === 'deck' && !bookmarksOnly) {
    return (
      <div className="w-full h-full flex flex-col">
        {/* TweetDeck Header */}
        <div className="sticky top-0 z-20 bg-white dark:bg-[#15202B] border-b border-[#E1E8ED] dark:border-[#38444D] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Columns size={17} className="text-[#1DA1F2]" />
            <h1 className="text-base font-extrabold text-[#14171A] dark:text-white">
              IDEON Deck
            </h1>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#E8F5FE] dark:bg-[#192734] text-[#1DA1F2] font-bold">
              Multi-Column
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={toggleViewMode}
              className="px-3 py-1.5 rounded-full border border-[#E1E8ED] dark:border-[#38444D] hover:bg-[#E8F5FE] dark:hover:bg-[#192734] text-xs font-bold text-[#1DA1F2] flex items-center space-x-1.5"
            >
              <LayoutList size={14} />
              <span>Classic Feed</span>
            </button>
            <button
              onClick={() => setShowCreateIdeaModal(true)}
              className="px-3 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold flex items-center space-x-1"
            >
              <Feather size={13} />
              <span>Post Idea</span>
            </button>
          </div>
        </div>

        {/* Desktop 4-Column TweetDeck Grid */}
        <div className="hidden lg:grid lg:grid-cols-4 gap-3 p-3 bg-[#E6ECF0] dark:bg-[#10171E] flex-1 min-h-[calc(100vh-52px)]">
          {/* Column 1: Main Idea Feed */}
          <section className="flex flex-col bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-xl overflow-hidden max-h-[calc(100vh-76px)]">
            <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between bg-[#F5F8FA] dark:bg-[#192734]">
              <span className="text-xs font-extrabold text-[#14171A] dark:text-white flex items-center space-x-1.5">
                <Sparkles size={14} className="text-[#1DA1F2]" />
                <span>Main Idea Feed</span>
              </span>
              <span className="text-[11px] font-bold text-[#657786] dark:text-[#8899A6]">{filteredIdeas.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filteredIdeas.map(idea => (
                <IdeaCard key={idea.id} idea={idea} compact />
              ))}
            </div>
          </section>

          {/* Column 2: Trending Ideas */}
          <section className="flex flex-col bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-xl overflow-hidden max-h-[calc(100vh-76px)]">
            <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between bg-[#F5F8FA] dark:bg-[#192734]">
              <span className="text-xs font-extrabold text-[#14171A] dark:text-white flex items-center space-x-1.5">
                <Flame size={14} className="text-[#1DA1F2]" />
                <span>Trending Ideas</span>
              </span>
              <span className="text-[11px] font-bold text-[#657786] dark:text-[#8899A6]">{trendingIdeas.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {trendingIdeas.map(idea => (
                <IdeaCard key={idea.id} idea={idea} compact />
              ))}
            </div>
          </section>

          {/* Column 3: Collaboration Activity */}
          <section className="flex flex-col bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-xl overflow-hidden max-h-[calc(100vh-76px)]">
            <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between bg-[#F5F8FA] dark:bg-[#192734]">
              <span className="text-xs font-extrabold text-[#14171A] dark:text-white flex items-center space-x-1.5">
                <Users2 size={14} className="text-[#1DA1F2]" />
                <span>Collaborations</span>
              </span>
              <span className="text-[11px] font-bold text-[#657786] dark:text-[#8899A6]">{collabIdeas.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {collabIdeas.map(idea => (
                <div
                  key={idea.id}
                  onClick={() => (idea.workspaceId ? navigateToWorkspace(idea.workspaceId) : navigateToIdea(idea.id))}
                  className="p-3 border-b border-[#E1E8ED] dark:border-[#38444D] hover:bg-[#F5F8FA] dark:hover:bg-[#192734] cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14171A] dark:text-white truncate">{idea.title}</span>
                    <span className="text-[10px] font-bold text-[#1DA1F2] shrink-0 ml-2">{idea.stage}</span>
                  </div>
                  <p className="text-[11px] text-[#657786] dark:text-[#8899A6] line-clamp-2">
                    {idea.collaboratorsNeededDesc || idea.problem}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Column 4: Notifications & Messages */}
          <section className="flex flex-col bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-xl overflow-hidden max-h-[calc(100vh-76px)]">
            <div className="px-3.5 py-2.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between bg-[#F5F8FA] dark:bg-[#192734]">
              <span className="text-xs font-extrabold text-[#14171A] dark:text-white flex items-center space-x-1.5">
                <Bell size={14} className="text-[#1DA1F2]" />
                <span>Alerts &amp; Inbox</span>
              </span>
              <button
                onClick={() => setActiveTab('notifications')}
                className="text-[11px] font-semibold text-[#1DA1F2] hover:underline"
              >
                Open
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#E1E8ED] dark:divide-[#38444D]">
              {(notifications || []).slice(0, 6).map(n => (
                <div key={n.id} className="p-3 text-xs hover:bg-[#F5F8FA] dark:hover:bg-[#192734]">
                  <p className="font-semibold text-[#14171A] dark:text-white">{n.title || 'Activity'}</p>
                  <p className="text-[11px] text-[#657786] dark:text-[#8899A6] mt-0.5">{n.message}</p>
                </div>
              ))}
              {(conversations || []).slice(0, 4).map(c => (
                <div
                  key={c.id}
                  onClick={() => {
                    setActiveConversationId(c.id);
                    setActiveTab('messages');
                  }}
                  className="p-3 text-xs hover:bg-[#F5F8FA] dark:hover:bg-[#192734] cursor-pointer flex items-center space-x-2"
                >
                  <MessageSquare size={14} className="text-[#1DA1F2] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-[#14171A] dark:text-white truncate">{c.otherUser?.name || 'Direct Message'}</p>
                    <p className="text-[11px] text-[#657786] dark:text-[#8899A6] truncate">{c.lastMessage || 'Open conversation'}</p>
                  </div>
                </div>
              ))}
              {(!notifications?.length && !conversations?.length) && (
                <p className="p-4 text-xs text-[#657786] dark:text-[#8899A6]">
                  Sign in to see your live notifications and messages here.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Mobile/Tablet fallback to standard list */}
        <div className="lg:hidden">
          {filteredIdeas.map(idea => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Classic Twitter Sticky Header */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#15202B]/95 backdrop-blur border-b border-[#E1E8ED] dark:border-[#38444D]">
        <div className="px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {bookmarksOnly && <Bookmark size={18} className="text-[#1DA1F2]" />}
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#14171A] dark:text-white">
                {bookmarksOnly ? 'Bookmarks' : selectedCourseFilter || 'Home'}
              </h1>
              {bookmarksOnly && (
                <p className="text-[11px] text-[#657786] dark:text-[#8899A6]">
                  Saved student ideas ({filteredIdeas.length})
                </p>
              )}
            </div>
          </div>

          {!bookmarksOnly && (
            <button
              onClick={toggleViewMode}
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1 rounded-full border border-[#E1E8ED] dark:border-[#38444D] hover:bg-[#E8F5FE] dark:hover:bg-[#192734] text-xs font-bold text-[#1DA1F2] transition-colors"
              title="Switch to TweetDeck multi-column view"
            >
              <Columns size={14} />
              <span>Deck View</span>
            </button>
          )}
        </div>

        {/* Feed Tabs */}
        {!bookmarksOnly && (
          <div className="flex border-t border-[#E1E8ED] dark:border-[#38444D] overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFeedFilterMode('all')}
              className={`flex-1 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                feedFilterMode === 'all'
                  ? 'border-[#1DA1F2] text-[#1DA1F2]'
                  : 'border-transparent text-[#657786] dark:text-[#8899A6] hover:bg-[#F5F8FA] dark:hover:bg-[#192734]'
              }`}
            >
              All Ideas ({ideas.length})
            </button>

            <button
              onClick={() => setFeedFilterMode('collaborators')}
              className={`flex-1 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center justify-center space-x-1.5 ${
                feedFilterMode === 'collaborators'
                  ? 'border-[#1DA1F2] text-[#1DA1F2]'
                  : 'border-transparent text-[#657786] dark:text-[#8899A6] hover:bg-[#F5F8FA] dark:hover:bg-[#192734]'
              }`}
            >
              <Users2 size={13} />
              <span>Collaborations</span>
            </button>

            {currentUser && (
              <button
                onClick={() => setFeedFilterMode('my-branch')}
                className={`flex-1 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center justify-center space-x-1.5 ${
                  feedFilterMode === 'my-branch'
                    ? 'border-[#1DA1F2] text-[#1DA1F2]'
                    : 'border-transparent text-[#657786] dark:text-[#8899A6] hover:bg-[#F5F8FA] dark:hover:bg-[#192734]'
                }`}
              >
                <GraduationCap size={13} />
                <span>{currentUser.course.split(' ')[0]}</span>
              </button>
            )}
          </div>
        )}

        {/* Stage Filter Sub-bar */}
        {!bookmarksOnly && (
          <div className="px-4 py-2 bg-[#F5F8FA] dark:bg-[#192734] border-t border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center space-x-2">
              <Filter size={12} className="text-[#657786] dark:text-[#8899A6]" />
              <select
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className="text-xs py-1 px-2.5 rounded-full bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] text-[#14171A] dark:text-white focus:outline-none focus:border-[#1DA1F2]"
              >
                <option value="all">All Stages</option>
                <option value="Idea Phase">Idea Phase</option>
                <option value="Concept Validation">Concept Validation</option>
                <option value="Prototyping">Prototyping</option>
                <option value="In Progress">In Progress</option>
                <option value="Ready to Launch">Ready to Launch</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-[11px] text-[#1DA1F2] font-bold hover:underline flex items-center space-x-1"
              >
                <X size={12} />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        )}

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="px-4 py-1.5 bg-[#E8F5FE] dark:bg-[#192734] border-t border-[#E1E8ED] dark:border-[#38444D] flex items-center space-x-2 text-[11px] overflow-x-auto">
            <span className="text-[#657786] dark:text-[#8899A6] font-medium">Active:</span>
            {selectedCourseFilter && (
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#15202B] border border-[#1DA1F2]/30 font-semibold flex items-center space-x-1 text-[#1DA1F2]">
                <span>{selectedCourseFilter}</span>
                <X size={11} className="cursor-pointer" onClick={() => setSelectedCourseFilter(null)} />
              </span>
            )}
            {selectedTagFilter && (
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#15202B] border border-[#1DA1F2]/30 font-semibold flex items-center space-x-1 text-[#1DA1F2]">
                <span>{selectedTagFilter}</span>
                <X size={11} className="cursor-pointer" onClick={() => setSelectedTagFilter(null)} />
              </span>
            )}
            {searchQuery && (
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#15202B] border border-[#1DA1F2]/30 font-semibold flex items-center space-x-1 text-[#1DA1F2]">
                <span>&ldquo;{searchQuery}&rdquo;</span>
                <X size={11} className="cursor-pointer" onClick={() => setSearchQuery('')} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Classic Twitter Inline Idea Composer */}
      {!bookmarksOnly && (
        <div className="px-4 py-3 border-b-4 border-[#E6ECF0] dark:border-[#10171E] bg-white dark:bg-[#15202B]">
          {currentUser ? (
            <form onSubmit={handleQuickPost} className="flex items-start space-x-3">
              <Avatar user={currentUser} size="md" />
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Idea title — What's your next big innovation?"
                  className="w-full text-sm font-semibold bg-transparent text-[#14171A] dark:text-white placeholder-[#657786] dark:placeholder-[#8899A6] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={quickBody}
                  onChange={(e) => setQuickBody(e.target.value)}
                  placeholder="Describe the problem and your proposed solution..."
                  className="w-full text-xs bg-transparent text-[#14171A] dark:text-[#E1E8ED] placeholder-[#657786] dark:placeholder-[#8899A6] focus:outline-none resize-none"
                />
                <div className="flex items-center justify-between pt-2 border-t border-[#E1E8ED] dark:border-[#38444D]">
                  <button
                    type="button"
                    onClick={() => setShowCreateIdeaModal(true)}
                    className="text-xs font-semibold text-[#1DA1F2] hover:underline"
                  >
                    + Add tags, skills &amp; schematic image
                  </button>
                  <button
                    type="submit"
                    disabled={postingQuick || !quickTitle.trim() || !quickBody.trim()}
                    className="px-4 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold disabled:opacity-40 transition-colors"
                  >
                    {postingQuick ? 'Posting...' : 'Post Idea'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between py-1">
              <p className="text-xs text-[#657786] dark:text-[#8899A6]">
                Sign in to share ideas, collaborate across branches, and join projects.
              </p>
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-4 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold shrink-0"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      )}

      {/* Timeline Feed */}
      <div>
        {filteredIdeas.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-bold text-[#14171A] dark:text-white">
              {bookmarksOnly ? 'No bookmarked ideas yet.' : 'No ideas match your current filter.'}
            </p>
            <p className="text-xs text-[#657786] dark:text-[#8899A6]">
              {bookmarksOnly
                ? 'Click the bookmark icon on any idea in the feed to save it here.'
                : 'Try clearing filters or be the first to post an idea!'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="mt-2 px-4 py-1.5 rounded-full bg-[#1DA1F2] text-white text-xs font-bold"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          filteredIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} />)
        )}
      </div>
    </div>
  );
}
