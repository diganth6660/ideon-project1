import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import api from '../lib/api';
import IdeaCard from './IdeaCard';
import { ArrowLeft, Edit3, Trash2, Save, X } from 'lucide-react';

export default function IdeaDetailView() {
  const { ideaId } = useParams();
  const navigate = useNavigate();
  const { ideas, currentUser, updateIdea, deleteIdea } = useApp();

  const [idea, setIdea] = useState(() => ideas.find(i => i.id === ideaId) || null);
  const [loading, setLoading] = useState(!idea);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const [editTitle, setEditTitle] = useState('');
  const [editProblem, setEditProblem] = useState('');
  const [editSolution, setEditSolution] = useState('');
  const [editStage, setEditStage] = useState('Initial idea');

  useEffect(() => {
    const fromCtx = ideas.find(i => i.id === ideaId);
    if (fromCtx) {
      setIdea(fromCtx);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    api.ideas.getById(ideaId)
      .then(res => {
        if (!cancelled) {
          setIdea(res.idea);
          setError('');
        }
      })
      .catch(err => {
        if (!cancelled) setError(err.message || 'Idea not found');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [ideaId, ideas]);

  const startEdit = () => {
    if (!idea) return;
    setEditTitle(idea.title);
    setEditProblem(idea.problem);
    setEditSolution(idea.solution);
    setEditStage(idea.stage || 'Initial idea');
    setEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const updated = await updateIdea(idea.id, {
      title: editTitle,
      problem: editProblem,
      solution: editSolution,
      stage: editStage
    });
    if (updated) {
      setIdea(updated);
      setEditing(false);
    }
  };

  const handleDelete = async () => {
    await deleteIdea(idea.id);
    navigate('/home');
  };

  const canModify = currentUser && idea && (currentUser.id === idea.authorId || currentUser.role === 'admin');

  return (
    <div className="w-full pb-24">
      <div className="sticky top-0 z-20 px-4 py-3 bg-white/90 dark:bg-black/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <ArrowLeft size={16} />
          </button>
          <h1 className="text-base font-black text-zinc-900 dark:text-white">Idea Details</h1>
        </div>

        {canModify && !editing && (
          <div className="flex items-center space-x-2">
            <button
              onClick={startEdit}
              className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold flex items-center space-x-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <Edit3 size={13} />
              <span>Edit</span>
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold flex items-center space-x-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="p-6 space-y-4 animate-pulse">
          <div className="h-6 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
          <div className="h-32 w-full bg-zinc-100 dark:bg-zinc-900 rounded-2xl" />
        </div>
      ) : error || !idea ? (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-bold">{error || 'Idea not found'}</p>
          <button
            onClick={() => navigate('/home')}
            className="px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold"
          >
            Back to Feed
          </button>
        </div>
      ) : editing ? (
        <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Stage</label>
            <select
              value={editStage}
              onChange={(e) => setEditStage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
            >
              <option value="Initial idea">Initial idea</option>
              <option value="Research">Research</option>
              <option value="Prototype development">Prototype development</option>
              <option value="Looking for collaborators">Looking for collaborators</option>
              <option value="In progress">In progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Problem Statement</label>
            <textarea
              rows={3}
              value={editProblem}
              onChange={(e) => setEditProblem(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Proposed Solution</label>
            <textarea
              rows={3}
              value={editSolution}
              onChange={(e) => setEditSolution(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              required
            />
          </div>
          <div className="flex items-center space-x-2">
            <button type="submit" className="px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold flex items-center space-x-1">
              <Save size={14} />
              <span>Save Changes</span>
            </button>
            <button type="button" onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-bold flex items-center space-x-1">
              <X size={14} />
              <span>Cancel</span>
            </button>
          </div>
        </form>
      ) : (
        <IdeaCard idea={idea} defaultExpanded />
      )}
    </div>
  );
}
