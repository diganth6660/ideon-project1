import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import IdeaCard from './IdeaCard';
import {
  Compass,
  Search,
  TrendingUp,
  Sparkles,
  Filter,
  GraduationCap,
  ArrowRight,
  Layers,
  CheckCircle2
} from 'lucide-react';

export default function ExploreView() {
  const {
    ideas,
    trendingTags,
    setSelectedTagFilter,
    selectedTagFilter,
    setSelectedCourseFilter,
    setActiveTab,
    courses
  } = useApp();

  const [keyword, setKeyword] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('all');

  const filteredIdeas = ideas.filter((idea) => {
    if (selectedDomain !== 'all') {
      const matchCourse = idea.course.toLowerCase().includes(selectedDomain.toLowerCase());
      const matchTag = (idea.tags || []).some(t => t.toLowerCase().includes(selectedDomain.toLowerCase()));
      if (!matchCourse && !matchTag) return false;
    }

    if (keyword.trim()) {
      const q = keyword.toLowerCase();
      const matchTitle = idea.title.toLowerCase().includes(q);
      const matchProblem = idea.problem.toLowerCase().includes(q);
      const matchSolution = idea.solution.toLowerCase().includes(q);
      const matchSkills = (idea.skillsNeeded || []).some(s => s.toLowerCase().includes(q));
      if (!matchTitle && !matchProblem && !matchSolution && !matchSkills) return false;
    }

    return true;
  });

  return (
    <div className="w-full pb-20">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#15202B]/95 backdrop-blur border-b border-[#E1E8ED] dark:border-[#38444D] px-4 py-4 space-y-3">
        <div>
          <h1 className="text-lg md:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center space-x-2">
            <Compass size={20} />
            <span>Explore & Discover</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Find cutting-edge research, regional tech, and cross-course collaborations at AIET Mijar
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search projects by keyword, hardware, AI model, or algorithm..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
          />
        </div>
      </div>

      {/* Explore Content */}
      <div className="p-4 md:p-6 space-y-6">
        {/* Trending Tags Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-zinc-950 dark:text-zinc-50 flex items-center space-x-1.5">
              <TrendingUp size={15} />
              <span>Trending Technical Domains in Mijar</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {trendingTags.map((item) => (
              <div
                key={item.tag}
                onClick={() => {
                  setSelectedTagFilter(item.tag);
                  setActiveTab('home');
                }}
                className="p-3 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B] hover:border-zinc-400 dark:hover:border-zinc-600 cursor-pointer transition-all space-y-1"
              >
                <div className="font-bold text-xs text-zinc-900 dark:text-white truncate">
                  {item.tag}
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                  <span>{item.category}</span>
                  <span>{item.count} posts</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Cross-Department Capstones */}
        <div className="p-5 rounded-2xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] space-y-3">
          <div className="flex items-center space-x-2 text-xs font-extrabold text-zinc-950 dark:text-zinc-50">
            <Sparkles size={16} />
            <span>AIET Interdisciplinary Spotlight</span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            The best solutions in coastal Karnataka emerge when engineering branches unite:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D]">
              <div className="font-bold text-zinc-900 dark:text-white">Agri + AI/ML + Mech</div>
              <p className="text-[11px] text-zinc-500">Autonomous tree-crop disease drones</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D]">
              <div className="font-bold text-zinc-900 dark:text-white">Civil + IoT + Data</div>
              <p className="text-[11px] text-zinc-500">Western Ghats flood warning telemetry</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D]">
              <div className="font-bold text-zinc-900 dark:text-white">Blockchain + ISE</div>
              <p className="text-[11px] text-zinc-500">Zero-Knowledge academic certificates</p>
            </div>
          </div>
        </div>

        {/* Filtered Project Results */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-zinc-950 dark:text-zinc-50 flex items-center space-x-1.5">
              <Layers size={15} />
              <span>Matching Ideas ({filteredIdeas.length})</span>
            </h3>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-b border-[#E1E8ED] dark:border-[#38444D]">
            {filteredIdeas.length > 0 ? (
              filteredIdeas.map((idea) => (
                <IdeaCard key={idea.id} idea={idea} />
              ))
            ) : (
              <div className="py-12 text-center text-zinc-500 text-xs">
                No matching projects found for "{keyword}".
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
