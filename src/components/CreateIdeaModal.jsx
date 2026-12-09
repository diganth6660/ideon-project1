import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Sparkles, AlertCircle } from 'lucide-react';

export default function CreateIdeaModal() {
  const {
    courses,
    currentUser,
    createIdea,
    showCreateIdeaModal,
    setShowCreateIdeaModal,
  } = useApp();

  // State hooks – each defined only once
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState(['AIET', 'Innovation']);
  const [skillInput, setSkillInput] = useState('');
  const [skillsNeeded, setSkillsNeeded] = useState([]);
  const [lookingForCollaborators, setLookingForCollaborators] = useState(true);
  const [collaboratorsNeededDesc, setCollaboratorsNeededDesc] = useState('');
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState('Idea Phase');

  // Initialise course once courses or currentUser are available
  useEffect(() => {
    if (currentUser?.course) {
      setCourse(currentUser.course);
    } else if (courses && courses.length > 0) {
      setCourse(courses[0].name);
    }
  }, [currentUser, courses]);

  if (!showCreateIdeaModal) return null;

  const handleAddTag = (e) => {
    e?.preventDefault();
    const clean = tagInput.trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAddSkill = (e) => {
    e?.preventDefault();
    const clean = skillInput.trim();
    if (clean && !skillsNeeded.includes(clean)) {
      setSkillsNeeded([...skillsNeeded, clean]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkillsNeeded(skillsNeeded.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!problem.trim()) newErrors.problem = 'Problem statement is required';
    if (!solution.trim()) newErrors.solution = 'Proposed solution is required';
    if (!course) newErrors.course = 'Please select an AIET program';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    createIdea({
      title: title.trim(),
      course,
      stage,
      problem: problem.trim(),
      solution: solution.trim(),
      tags,
      skillsNeeded,
      lookingForCollaborators,
      collaboratorsNeededDesc: collaboratorsNeededDesc.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-2xl shadow-2xl my-8 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center space-x-2">
              <Sparkles size={18} />
              <span>Pitch an Idea on IDEON</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Share your project problem, solution, and find multidisciplinary collaborators across AIET Mijar.
            </p>
          </div>
          <button
            onClick={() => setShowCreateIdeaModal(false)}
            className="p-2 rounded-xl text-zinc-500 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">Project / Idea Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: null });
              }}
              placeholder="e.g. Autonomous Arecanut Spraying Quadcopter for Coastal Plantations"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs md:text-sm bg-[#F5F8FA] dark:bg-[#192734] border ${errors.title ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-800'} text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white`}
            />
            {errors.title && (
              <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                <AlertCircle size={12} />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          {/* Course & Stage grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* AIET Course */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">Primary AIET Course / Department *</label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Stage */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">Current Project Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
              >
                <option value="Idea Phase">Idea Phase (Concept)</option>
                <option value="Concept Validation">Concept Validation (Research &amp; Lit Review)</option>
                <option value="Prototyping">Prototyping (Lab MVP)</option>
                <option value="In Progress">In Progress (Active Development)</option>
                <option value="Ready to Launch">Ready to Launch (Exhibition &amp; Deployment)</option>
              </select>
            </div>
          </div>

          {/* Problem Statement */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">The Problem Statement *</label>
            <textarea
              rows={3}
              value={problem}
              onChange={(e) => {
                setProblem(e.target.value);
                if (errors.problem) setErrors({ ...errors, problem: null });
              }}
              placeholder="What pain point, regional challenge, or technical bottleneck are you tackling?"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs md:text-sm bg-[#F5F8FA] dark:bg-[#192734] border ${errors.problem ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-800'} text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white`}
            />
            {errors.problem && (
              <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                <AlertCircle size={12} />
                <span>{errors.problem}</span>
              </p>
            )}
          </div>

          {/* Proposed Solution */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">Proposed Solution &amp; Innovation *</label>
            <textarea
              rows={3}
              value={solution}
              onChange={(e) => {
                setSolution(e.target.value);
                if (errors.solution) setErrors({ ...errors, solution: null });
              }}
              placeholder="How does your technology, engineering approach, or design solve this?"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs md:text-sm bg-[#F5F8FA] dark:bg-[#192734] border ${errors.solution ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-800'} text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white`}
            />
            {errors.solution && (
              <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                <AlertCircle size={12} />
                <span>{errors.solution}</span>
              </p>
            )}
          </div>

          {/* Skills Required */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">Skills / Capabilities Needed</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="e.g. PyTorch, SolidWorks, KiCAD, React, ESP32, FEA..."
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
              />
              <button type="button" onClick={handleAddSkill} className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold hover:bg-zinc-300 dark:hover:bg-zinc-700">
                Add Skill
              </button>
            </div>
            {skillsNeeded.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skillsNeeded.map((skill, idx) => (
                  <span key={idx} className="inline-flex items-center space-x-1 text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium">
                    <span>{skill}</span>
                    <button type="button" onClick={() => handleRemoveSkill(skill)} className="text-zinc-400 hover:text-black dark:hover:text-white">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">Topic Tags</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Add tags (e.g. AgriTech, IoT, CleanMobility, Web3)..."
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
              />
              <button type="button" onClick={handleAddTag} className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold hover:bg-zinc-300 dark:hover:bg-zinc-700">
                Add Tag
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center space-x-1 text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono">
                    <span>#{tag}</span>
                    <button type="button" onClick={() => handleRemoveTag(tag)} className="text-zinc-400 hover:text-black dark:hover:text-white">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Collaboration Checkbox & Description */}
          <div className="p-4 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] bg-zinc-50/60 dark:bg-zinc-900/40 space-y-3">
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={lookingForCollaborators}
                onChange={(e) => setLookingForCollaborators(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-400 text-black focus:ring-black"
              />
              <span className="text-xs font-bold text-zinc-900 dark:text-white">
                I am looking for student collaborators from other AIET courses
              </span>
            </label>
            {lookingForCollaborators && (
              <div className="space-y-1 pl-6">
                <label className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Who do you need on your team?</label>
                <input
                  type="text"
                  value={collaboratorsNeededDesc}
                  onChange={(e) => setCollaboratorsNeededDesc(e.target.value)}
                  placeholder="e.g. Need 1 Mechanical student for CAD/FEA and 1 MBA student for pitch deck"
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex items-center justify-end space-x-3 border-t border-[#E1E8ED] dark:border-[#38444D]">
            <button
              type="button"
              onClick={() => setShowCreateIdeaModal(false)}
              className="px-4 py-2.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold shadow hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-[0.98]"
            >
              Publish Idea to AIET Feed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
