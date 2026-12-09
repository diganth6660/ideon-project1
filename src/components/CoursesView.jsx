import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  GraduationCap,
  ArrowRight,
  Lightbulb,
  Users,
  Search,
  BookOpen,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function CoursesView() {
  const {
    courses,
    ideas,
    setSelectedCourseFilter,
    setActiveTab,
    setShowCreateIdeaModal
  } = useApp();

  const [courseSearch, setCourseSearch] = useState('');

  const filteredCourses = courses.filter(c =>
    c.name.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.shortName.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.description.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const handleSelectCourse = (courseName) => {
    setSelectedCourseFilter(courseName);
    setActiveTab('feed');
  };

  return (
    <div className="w-full pb-16">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#15202B]/95 backdrop-blur border-b border-[#E1E8ED] dark:border-[#38444D] px-4 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg md:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center space-x-2">
              <GraduationCap size={20} />
              <span>AIET Academic Programs</span>
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Browse ideas and cross-disciplinary collaborations across all 11 departments at AIET Mijar.
            </p>
          </div>

          {/* Search programs */}
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Search AIET branch..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            />
          </div>
        </div>
      </div>

      {/* Program Grid */}
      <div className="p-4 md:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => {
            // Count actual ideas from this course in the state
            const actualIdeasCount = ideas.filter(i => i.course === course.name).length;

            return (
              <div
                key={course.id}
                onClick={() => handleSelectCourse(course.name)}
                className="p-5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B] hover:border-zinc-400 dark:hover:border-zinc-600 transition-all cursor-pointer group flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#F5F8FA] dark:bg-[#192734] text-zinc-700 dark:text-zinc-300 border border-[#E1E8ED] dark:border-[#38444D]">
                      Code: {course.code}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 group-hover:text-black dark:group-hover:text-white flex items-center space-x-1 transition-colors">
                      <span>Explore Ideas</span>
                      <ChevronRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm md:text-base text-zinc-950 dark:text-zinc-50 group-hover:underline leading-snug">
                    {course.name}
                  </h3>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                    {course.description}
                  </p>
                </div>

                {/* Footer metrics */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1 font-medium">
                      <Lightbulb size={13} />
                      <span>{actualIdeasCount} {actualIdeasCount === 1 ? 'Idea' : 'Ideas'}</span>
                    </span>
                    <span className="flex items-center space-x-1 font-medium">
                      <Users size={13} />
                      <span>{course.stats.studentsCount} Students</span>
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 group-hover:underline">
                    View Branch Feed →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* AIET Mijar Multi-Disciplinary Callout */}
        <div className="p-6 rounded-2xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-sm font-extrabold text-zinc-900 dark:text-white">
              <Sparkles size={16} />
              <span>Cross-Department Capstone Projects</span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-xl">
              Alva's Institute of Engineering & Technology encourages multi-departmental team formations. For example, Agri Engineering + AI/ML + Mechanical collaboration yields state-of-the-art agricultural automation for coastal Karnataka.
            </p>
          </div>

          <button
            onClick={() => setShowCreateIdeaModal(true)}
            className="px-5 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs shadow-sm hover:opacity-90 shrink-0 self-start sm:self-center"
          >
            Post Interdisciplinary Idea
          </button>
        </div>
      </div>
    </div>
  );
}
