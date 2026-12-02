import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import IdeaCard from './IdeaCard';
import Avatar from './Avatar';
import {
  Sparkles,
  Filter,
  X,
  Search,
  PlusCircle,
  Lightbulb,
  GraduationCap,
  Users2
} from 'lucide-react';

export default function FeedView() {
  const {
    ideas,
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
    activeTab
  } = useApp();

  const [selectedStage, setSelectedStage] = useState('all');

  // Filter ideas based on active tab, search, branch, tag, and stage
  const filteredIdeas = ideas.filter(idea => {
    // Mode filter
    if (feedFilterMode === 'collaborators' && !idea.lookingForCollaborators) {
      return false;
    }
    if (feedFilterMode === 'my-branch' && (!currentUser || idea.course !== currentUser.course)) {
      return false;
    }

    // Specific course filter
    if (selectedCourseFilter && idea.course !== selectedCourseFilter) {
      return false;
    }

    // Tag filter
    if (selectedTagFilter) {
      const cleanTag = selectedTagFilter.replace('#', '').toLowerCase();
      const hasTag = (idea.tags || []).some(t => t.toLowerCase().includes(cleanTag));
      if (!hasTag) return false;
    }

    // Stage filter
    if (selectedStage !== 'all' && idea.stage !== selectedStage) {
      return false;
    }

    // Search query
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

  const clearAllFilters = () => {
    setSelectedCourseFilter(null);
    setSelectedTagFilter(null);
    setSelectedStage('all');
    setSearchQuery('');
    setFeedFilterMode('all');
  };

  const hasActiveFilters = selectedCourseFilter || selectedTagFilter || selectedStage !== 'all' || searchQuery || feedFilterMode !== 'all';

  return (
    <div className="w-full">
      {/* Feed Sticky Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-base md:text-lg font-black tracking-tight text-zinc-950 dark:text-zinc-50">
              {selectedCourseFilter ? selectedCourseFilter : 'AIET Campus Feed'}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Alva's Institute of Engineering & Technology, Mijar
            </p>
          </div>

          <button
            onClick={() => setShowCreateIdeaModal(true)}
            className="md:hidden px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-bold flex items-center space-x-1"
          >
            <PlusCircle size={14} />
            <span>Post</span>
          </button>
        </div>

        {/* Primary Feed Tabs */}
        <div className="flex border-t border-zinc-200/80 dark:border-zinc-800/80 px-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setFeedFilterMode('all')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              feedFilterMode === 'all'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            All Ideas ({ideas.length})
          </button>

          <button
            onClick={() => setFeedFilterMode('collaborators')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
              feedFilterMode === 'collaborators'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Users2 size={13} />
            <span>Seeking Collaborators</span>
          </button>

          {currentUser && (
            <button
              onClick={() => setFeedFilterMode('my-branch')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
                feedFilterMode === 'my-branch'
                  ? 'border-black dark:border-white text-black dark:text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <GraduationCap size={13} />
              <span>My Branch ({currentUser.course.split(' ')[0]})</span>
            </button>
          )}
        </div>

        {/* Stage & Filter Controls Sub-bar */}
        <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-900/40 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between gap-2 overflow-x-auto text-xs">
          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-zinc-500 font-medium text-[11px] flex items-center space-x-1">
              <Filter size={11} />
              <span>Stage:</span>
            </span>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="text-xs py-1 px-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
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
              className="text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white font-medium flex items-center space-x-1 shrink-0 ml-auto"
            >
              <X size={12} />
              <span>Clear filters</span>
            </button>
          )}
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="px-4 py-1.5 bg-zinc-100 dark:bg-zinc-900 flex items-center space-x-2 text-[11px] overflow-x-auto">
            <span className="text-zinc-500 font-medium">Filtering by:</span>
            {selectedCourseFilter && (
              <span className="px-2 py-0.5 rounded-md bg-white dark:bg-black border border-zinc-300 dark:border-zinc-700 font-semibold flex items-center space-x-1">
                <span>Course: {selectedCourseFilter}</span>
                <X size={11} className="cursor-pointer" onClick={() => setSelectedCourseFilter(null)} />
              </span>
            )}
            {selectedTagFilter && (
              <span className="px-2 py-0.5 rounded-md bg-white dark:bg-black border border-zinc-300 dark:border-zinc-700 font-semibold flex items-center space-x-1">
                <span>{selectedTagFilter}</span>
                <X size={11} className="cursor-pointer" onClick={() => setSelectedTagFilter(null)} />
              </span>
            )}
            {searchQuery && (
              <span className="px-2 py-0.5 rounded-md bg-white dark:bg-black border border-zinc-300 dark:border-zinc-700 font-semibold flex items-center space-x-1">
                <span>Query: "{searchQuery}"</span>
                <X size={11} className="cursor-pointer" onClick={() => setSearchQuery('')} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Quick Composer Box at top of Feed */}
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black">
        <div
          onClick={() => setShowCreateIdeaModal(true)}
          className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50/70 dark:bg-zinc-900/40 cursor-pointer transition-all flex items-center space-x-3.5 group"
        >
          <Avatar user={currentUser} size="md" />
          <div className="flex-1 text-xs md:text-sm text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 font-medium transition-colors">
            Have an idea for AIET? Pitch a problem, solution & find collaborators...
          </div>
          <button className="px-3 py-1.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-xs shadow-sm shrink-0">
            Post
          </button>
        </div>
      </div>

      {/* Feed List */}
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {filteredIdeas.length > 0 ? (
          filteredIdeas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))
        ) : (
          /* Empty State */
          <div className="py-16 px-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center mx-auto">
              <Lightbulb size={24} />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                No matching project ideas found
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                {hasActiveFilters
                  ? "We couldn't find any ideas matching your current filters or search terms."
                  : "Be the first student to publish an innovative idea for this branch!"}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-center space-x-3">
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-800 dark:text-zinc-200"
                >
                  Clear All Filters
                </button>
              )}
              <button
                onClick={() => setShowCreateIdeaModal(true)}
                className="px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 shadow-sm"
              >
                Post New Idea
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
