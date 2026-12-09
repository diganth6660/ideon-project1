import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lightbulb, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STAGES = [
  'Initial idea',
  'Research',
  'Prototype development',
  'Looking for collaborators',
  'In progress',
  'Completed'
];

export default function CreateIdeaView() {
  const { currentUser, courses, createIdea } = useApp();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState(currentUser?.course || courses[0]?.name || 'Computer Science & Engineering');
  const [category, setCategory] = useState('Technology');
  const [stage, setStage] = useState('Initial idea');
  const [tagsInput, setTagsInput] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [lookingForCollaborators, setLookingForCollaborators] = useState(true);
  const [collaboratorsNeededDesc, setCollaboratorsNeededDesc] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !problem.trim() || !solution.trim()) {
      setError('Title, Problem Statement, and Proposed Solution are required.');
      return;
    }

    setSubmitting(true);
    try {
      await createIdea({
        title: title.trim(),
        problem: problem.trim(),
        solution: solution.trim(),
        description: description.trim(),
        course,
        category,
        stage,
        tags: tagsInput.split(',').map(t => t.replace(/^#/, '').trim()).filter(Boolean),
        skillsNeeded: skillsInput.split(',').map(s => s.trim()).filter(Boolean),
        lookingForCollaborators,
        collaboratorsNeededDesc: collaboratorsNeededDesc.trim()
      });
    } catch (err) {
      setError(err.message || 'Failed to publish idea.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full p-4 md:p-6 pb-24 space-y-6">
      <div className="pb-4 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center space-x-2">
              <Lightbulb size={20} />
              <span>Publish an Idea</span>
            </h1>
            <p className="text-xs text-zinc-500">Share your innovation with AIET Mijar students and find collaborators</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-xs font-semibold flex items-center space-x-2">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold mb-1.5">Idea Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Autonomous Drone Spraying for Arecanut Farms"
            className="w-full px-4 py-2.5 rounded-xl text-sm bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">AIET Course *</label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D]"
            >
              {courses.map(c => (
                <option key={c.id || c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Project Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D]"
            >
              {STAGES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1.5">Problem Statement *</label>
          <textarea
            rows={3}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="What real-world problem does this solve?"
            className="w-full px-4 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1.5">Proposed Solution *</label>
          <textarea
            rows={3}
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            placeholder="How will your solution address the problem?"
            className="w-full px-4 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1.5">Detailed Description (Optional)</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Architecture, hardware/software stack, or research notes..."
            className="w-full px-4 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Tags (comma separated)</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="AgriTech, AI, IoT"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Required Skills (comma separated)</label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, PyTorch, Embedded C"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D]"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734]/40 space-y-3">
          <label className="flex items-center space-x-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={lookingForCollaborators}
              onChange={(e) => setLookingForCollaborators(e.target.checked)}
              className="w-4 h-4 accent-black dark:accent-white"
            />
            <span className="text-xs font-bold">Looking for Collaborators</span>
          </label>
          {lookingForCollaborators && (
            <input
              type="text"
              value={collaboratorsNeededDesc}
              onChange={(e) => setCollaboratorsNeededDesc(e.target.value)}
              placeholder="Describe what teammates you are looking for (e.g., 1 ECE student for PCB design)..."
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D]"
            />
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold flex items-center space-x-2 disabled:opacity-50"
          >
            <CheckCircle2 size={16} />
            <span>{submitting ? 'Publishing...' : 'Publish Idea'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
