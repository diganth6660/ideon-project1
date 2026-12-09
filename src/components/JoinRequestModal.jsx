import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Users, ShieldAlert, Sparkles } from 'lucide-react';

export default function JoinRequestModal() {
  const {
    joinRequestModalIdea,
    setJoinRequestModalIdea,
    sendJoinRequest,
    currentUser
  } = useApp();

  const [role, setRole] = useState('');
  const [message, setMessage] = useState('');

  if (!joinRequestModalIdea) return null;

  const idea = joinRequestModalIdea;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!role.trim()) return;

    sendJoinRequest(idea.id, {
      role: role.trim(),
      message: message.trim() || `I'm a ${currentUser.year} ${currentUser.course} student and would love to contribute to ${idea.title}.`
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-2xl p-6 space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E1E8ED] dark:border-[#38444D]">
          <div>
            <h3 className="font-extrabold text-base text-zinc-950 dark:text-zinc-50 flex items-center space-x-1.5">
              <Users size={17} />
              <span>Request to Join Project</span>
            </h3>
            <p className="text-xs text-zinc-500">
              Apply to collaborate on this AIET student idea
            </p>
          </div>
          <button
            onClick={() => setJoinRequestModalIdea(null)}
            className="text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Idea Target Info */}
        <div className="p-3 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Project
          </div>
          <div className="font-bold text-xs md:text-sm text-zinc-900 dark:text-white">
            {idea.title}
          </div>
          <div className="text-[11px] text-zinc-500">
            Department: {idea.course}
          </div>
          {idea.collaboratorsNeededDesc && (
            <div className="text-xs text-zinc-600 dark:text-zinc-400 pt-1 italic">
              "Seeking: {idea.collaboratorsNeededDesc}"
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Your Proposed Contribution / Role *
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Embedded Telemetry Lead, CAD Designer, React Frontend Developer..."
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Pitch / Message to Project Lead
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Hi! As an ${currentUser.course} student, I can help build... (mention your relevant coursework or past projects)`}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            />
          </div>

          <div className="pt-2 flex items-center justify-end space-x-2 border-t border-[#E1E8ED] dark:border-[#38444D]">
            <button
              type="button"
              onClick={() => setJoinRequestModalIdea(null)}
              className="px-4 py-2 text-xs font-semibold text-zinc-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!role.trim()}
              className="px-5 py-2 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center space-x-1.5"
            >
              <Send size={13} />
              <span>Send Collaboration Pitch</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
