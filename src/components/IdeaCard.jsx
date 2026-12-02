import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  FolderKanban,
  Users2,
  Send,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  ShieldAlert,
  Trash2
} from 'lucide-react';

export default function IdeaCard({ idea }) {
  const {
    currentUser,
    users,
    toggleLikeIdea,
    toggleBookmarkIdea,
    addCommentToIdea,
    deleteIdea,
    openReportModal,
    setSelectedCourseFilter,
    setSelectedTagFilter,
    setJoinRequestModalIdea,
    navigateToProfile,
    navigateToWorkspace,
    showToast,
    workspaces
  } = useApp();

  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [copied, setCopied] = useState(false);

  // Author details
  const author = users.find(u => u.id === idea.authorId) || {
    name: 'AIET Student',
    username: 'student_aiet',
    avatar: 'AS',
    course: idea.course,
    year: 'Undergraduate'
  };

  const isAuthor = currentUser.id === idea.authorId;
  const isLiked = !!idea.likedByMe;
  const isBookmarked = !!idea.bookmarkedByMe;

  // Check if current user already sent a join request
  const myJoinRequest = (idea.joinRequests || []).find(r => r.applicantId === currentUser.id);

  // Pending requests count for the author
  const pendingRequestsCount = (idea.joinRequests || []).filter(r => r.status === 'pending').length;

  const handleShare = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText?.(window.location.origin + '#' + idea.id);
    setCopied(true);
    showToast('Idea link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addCommentToIdea(idea.id, commentInput);
    setCommentInput('');
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <article className="border-b border-zinc-200 dark:border-zinc-800 p-4 md:p-5 hover:bg-zinc-50/50 dark:hover:bg-zinc-950/40 transition-colors">
      {/* Top row: Author identity, stage badge, time */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start space-x-3 min-w-0">
          {/* Avatar */}
          <Avatar
            user={author}
            size="md"
            onClick={() => navigateToProfile(author.id)}
          />

          {/* Author Name & Course */}
          <div className="min-w-0">
            <div className="flex items-center space-x-2 flex-wrap">
              <span
                onClick={() => navigateToProfile(author.id)}
                className="font-bold text-sm text-zinc-900 dark:text-white cursor-pointer hover:underline truncate"
              >
                {author.name}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                @{author.username}
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {formatDate(idea.createdAt)}
              </span>
            </div>

            <div className="flex items-center space-x-1.5 mt-0.5 text-xs text-zinc-600 dark:text-zinc-400 flex-wrap">
              <span
                onClick={() => setSelectedCourseFilter(idea.course)}
                className="font-medium hover:text-zinc-900 dark:hover:text-white cursor-pointer hover:underline"
              >
                {idea.course}
              </span>
              <span>•</span>
              <span>{author.year}</span>
            </div>
          </div>
        </div>

        {/* Project Stage Badge */}
        <div className="shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">
            {idea.stage || 'Idea'}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-extrabold text-base md:text-lg text-zinc-950 dark:text-zinc-50 tracking-tight leading-snug mb-3">
        {idea.title}
      </h3>

      {/* Schematic / Visual Concept Image */}
      {idea.imageUrl && (
        <div className="mb-3.5 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950 shadow-xs">
          <img
            src={idea.imageUrl}
            alt={idea.title}
            className="w-full h-auto object-cover max-h-72"
            loading="lazy"
          />
          {idea.imageCaption && (
            <p className="px-3.5 py-1.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/60">
              {idea.imageCaption}
            </p>
          )}
        </div>
      )}

      {/* Problem & Solution Cards (Readable microblogging structure) */}
      <div className="space-y-2.5 mb-3.5">
        {/* Problem */}
        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200/80 dark:border-zinc-800/80">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 flex items-center space-x-1">
            <span>Problem Statement</span>
          </div>
          <p className="text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {idea.problem}
          </p>
        </div>

        {/* Solution */}
        <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 mb-1 flex items-center space-x-1">
            <span>Proposed Solution</span>
          </div>
          <p className="text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {idea.solution}
          </p>
        </div>
      </div>

      {/* Skills Needed & Tags */}
      <div className="space-y-2 mb-3.5">
        {idea.skillsNeeded && idea.skillsNeeded.length > 0 && (
          <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1">
              Skills Required:
            </span>
            {idea.skillsNeeded.map((skill, idx) => (
              <span
                key={idx}
                className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Tags */}
        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
          {idea.tags && idea.tags.map((tag, idx) => {
            const formatted = tag.startsWith('#') ? tag : `#${tag}`;
            return (
              <button
                key={idx}
                onClick={() => setSelectedTagFilter(formatted)}
                className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
              >
                {formatted}
              </button>
            );
          })}
        </div>
      </div>

      {/* Collaboration Opportunity Box */}
      {idea.lookingForCollaborators && (
        <div className="p-3 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/30 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <Users2 size={14} />
              <span>Seeking AIET Collaborators</span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {idea.collaboratorsNeededDesc || 'Looking for passionate students across other AIET branches to build this together.'}
            </p>
          </div>

          <div className="shrink-0 flex items-center space-x-2">
            {isAuthor ? (
              <button
                onClick={() => {
                  if (idea.workspaceId) {
                    navigateToWorkspace(idea.workspaceId);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:opacity-90 transition-opacity flex items-center space-x-1.5"
              >
                <FolderKanban size={13} />
                <span>Workspace</span>
                {pendingRequestsCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-black text-white dark:bg-black dark:text-white text-[10px]">
                    {pendingRequestsCount} new
                  </span>
                )}
              </button>
            ) : myJoinRequest ? (
              <span className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center space-x-1">
                <ShieldCheck size={13} />
                <span>Request {myJoinRequest.status === 'accepted' ? 'Accepted' : 'Pending'}</span>
              </span>
            ) : (
              <button
                onClick={() => setJoinRequestModalIdea(idea)}
                className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all flex items-center space-x-1 shadow-sm"
              >
                <span>Request to Join</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Action / Interaction Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-900/80 text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center space-x-4 sm:space-x-6">
          {/* Like Button */}
          <button
            onClick={() => toggleLikeIdea(idea.id)}
            className={`flex items-center space-x-1.5 text-xs font-semibold transition-colors group ${
              isLiked ? 'text-zinc-950 dark:text-white font-bold' : 'hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title="Like this idea"
          >
            <Heart
              size={16}
              className={`transition-transform group-active:scale-125 ${
                isLiked ? 'fill-zinc-900 dark:fill-white text-zinc-900 dark:text-white' : ''
              }`}
            />
            <span>{idea.likesCount || 0}</span>
          </button>

          {/* Comment Toggle */}
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-1.5 text-xs font-medium hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
            title="Discussion & Comments"
          >
            <MessageSquare size={16} />
            <span>{(idea.comments || []).length}</span>
          </button>

          {/* Bookmark Button */}
          <button
            onClick={() => toggleBookmarkIdea(idea.id)}
            className={`flex items-center space-x-1.5 text-xs font-medium transition-colors ${
              isBookmarked ? 'text-zinc-950 dark:text-white font-bold' : 'hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title="Save to bookmarks"
          >
            <Bookmark
              size={16}
              className={isBookmarked ? 'fill-zinc-900 dark:fill-white text-zinc-900 dark:text-white' : ''}
            />
            <span>{idea.bookmarksCount || 0}</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          {/* Project Workspace Link */}
          {idea.workspaceId && (
            <button
              onClick={() => navigateToWorkspace(idea.workspaceId)}
              className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
              title="Open Project Collaboration Workspace"
            >
              <FolderKanban size={15} />
            </button>
          )}

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
            title="Copy idea link"
          >
            {copied ? <Check size={15} className="text-zinc-900 dark:text-white" /> : <Share2 size={15} />}
          </button>

          {/* Report Button */}
          <button
            onClick={() => openReportModal('idea', idea.id, idea.authorId)}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            title="Report inappropriate content"
          >
            <ShieldAlert size={15} />
          </button>

          {/* Delete Button (Author or Admin) */}
          {(isAuthor || currentUser?.role === 'admin') && (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this idea?')) {
                  deleteIdea(idea.id);
                }
              }}
              className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              title="Delete idea"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Expandable Inline Comments Thread */}
      {showComments && (
        <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span>Idea Discussion ({(idea.comments || []).length})</span>
            <span className="text-[10px] text-zinc-400">AIET Student Feedback</span>
          </div>

          {/* Comments List */}
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {(idea.comments && idea.comments.length > 0) ? (
              idea.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div
                      onClick={() => navigateToProfile(comment.authorId)}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <Avatar
                        user={users.find(u => u.id === comment.authorId) || { name: comment.authorName, avatar: comment.authorAvatar }}
                        size="xs"
                      />
                      <span className="font-semibold text-zinc-900 dark:text-white hover:underline">
                        {comment.authorName}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        @{comment.authorUsername}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-400">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300 pl-6 leading-relaxed">
                    {comment.text}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-zinc-500 italic py-1">
                No comments yet. Start the conversation with the author!
              </p>
            )}
          </div>

          {/* New Comment Composer */}
          <form onSubmit={handleCommentSubmit} className="flex items-center space-x-2 pt-1">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Ask a question or offer cross-branch help..."
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white placeholder-zinc-400"
            />
            <button
              type="submit"
              disabled={!commentInput.trim()}
              className="px-3 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center space-x-1 shrink-0"
            >
              <Send size={12} />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
