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
  ArrowRight,
  ShieldCheck,
  Check,
  ShieldAlert,
  Trash2
} from 'lucide-react';

export default function IdeaCard({ idea, compact = false }) {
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
    navigateToIdea,
    showToast
  } = useApp();

  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [copied, setCopied] = useState(false);

  const author = users.find(u => u.id === idea.authorId) || {
    name: 'AIET Student',
    username: 'student_aiet',
    avatar: 'AS',
    course: idea.course,
    year: 'Undergraduate'
  };

  const isAuthor = currentUser?.id === idea.authorId;
  const isLiked = !!idea.likedByMe;
  const isBookmarked = !!idea.bookmarkedByMe;

  const myJoinRequest = currentUser
    ? (idea.joinRequests || []).find(r => r.applicantId === currentUser.id)
    : null;

  const pendingRequestsCount = (idea.joinRequests || []).filter(r => r.status === 'pending').length;

  const handleShare = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText?.(`${window.location.origin}/ideas/${idea.id}`);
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

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffHours < 1) return 'now';
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <article
      className={`border-b border-[#E1E8ED] dark:border-[#38444D] ${
        compact ? 'p-3' : 'px-4 py-3.5'
      } hover:bg-[#F5F8FA] dark:hover:bg-[#192734]/70 transition-colors`}
    >
      <div className="flex items-start space-x-3">
        {/* Left Avatar */}
        <Avatar
          user={author}
          size={compact ? 'sm' : 'md'}
          onClick={() => navigateToProfile(author.id)}
        />

        {/* Right Content Column */}
        <div className="flex-1 min-w-0">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center space-x-1.5 flex-wrap min-w-0 text-xs">
              <span
                onClick={() => navigateToProfile(author.id)}
                className="font-bold text-[#14171A] dark:text-white cursor-pointer hover:underline truncate"
              >
                {author.name}
              </span>
              <span className="text-[#657786] dark:text-[#8899A6] truncate">
                @{author.username}
              </span>
              <span className="text-[#657786] dark:text-[#8899A6]">·</span>
              <span className="text-[#657786] dark:text-[#8899A6]">
                {formatDate(idea.createdAt)}
              </span>
              {!compact && (
                <>
                  <span className="text-[#657786] dark:text-[#8899A6]">·</span>
                  <button
                    onClick={() => setSelectedCourseFilter(idea.course)}
                    className="text-[#1DA1F2] hover:underline font-medium truncate"
                  >
                    {idea.course}
                  </button>
                </>
              )}
            </div>

            <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5FE] dark:bg-[#192734] text-[#1DA1F2] border border-[#1DA1F2]/25">
              {idea.stage || 'Idea'}
            </span>
          </div>

          {/* Idea Title */}
          <h3
            onClick={() => navigateToIdea(idea.id)}
            className={`font-bold ${
              compact ? 'text-xs mt-1' : 'text-[15px] mt-1'
            } text-[#14171A] dark:text-white leading-snug cursor-pointer hover:text-[#1DA1F2] transition-colors`}
          >
            {idea.title}
          </h3>

          {/* Problem & Solution */}
          <div className={`mt-1.5 space-y-1.5 ${compact ? 'text-xs' : 'text-[13px]'} text-[#14171A] dark:text-[#E1E8ED] leading-relaxed`}>
            <p className={compact ? 'line-clamp-2' : ''}>
              <span className="font-semibold text-[#657786] dark:text-[#8899A6]">Problem: </span>
              {idea.problem}
            </p>
            {!compact && (
              <p>
                <span className="font-semibold text-[#1DA1F2]">Solution: </span>
                {idea.solution}
              </p>
            )}
          </div>

          {/* Image Attachment */}
          {!compact && idea.imageUrl && (
            <div className="mt-2.5 rounded-xl overflow-hidden border border-[#E1E8ED] dark:border-[#38444D]">
              <img
                src={idea.imageUrl}
                alt={idea.title}
                className="w-full h-auto object-cover max-h-72"
                loading="lazy"
              />
              {idea.imageCaption && (
                <p className="px-3 py-1.5 text-[11px] text-[#657786] dark:text-[#8899A6] bg-[#F5F8FA] dark:bg-[#192734] border-t border-[#E1E8ED] dark:border-[#38444D]">
                  {idea.imageCaption}
                </p>
              )}
            </div>
          )}

          {/* Skills & Hashtags */}
          {!compact && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {(idea.tags || []).map((tag, idx) => {
                const formatted = tag.startsWith('#') ? tag : `#${tag}`;
                return (
                  <button
                    key={`tag-${idx}`}
                    onClick={() => setSelectedTagFilter(formatted)}
                    className="text-xs font-medium text-[#1DA1F2] hover:underline"
                  >
                    {formatted}
                  </button>
                );
              })}
              {(idea.skillsNeeded || []).map((skill, idx) => (
                <span
                  key={`skill-${idx}`}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F5F8FA] dark:bg-[#192734] text-[#657786] dark:text-[#8899A6] border border-[#E1E8ED] dark:border-[#38444D]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          {/* Collaboration Opportunity Banner */}
          {!compact && idea.lookingForCollaborators && (
            <div className="mt-2.5 p-2.5 rounded-xl border border-[#1DA1F2]/30 bg-[#E8F5FE]/60 dark:bg-[#192734] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-[#1DA1F2]">
                  <Users2 size={13} />
                  <span>Seeking Collaborators</span>
                </div>
                <p className="text-[11px] text-[#657786] dark:text-[#8899A6] truncate">
                  {idea.collaboratorsNeededDesc || 'Looking for AIET teammates across branches.'}
                </p>
              </div>

              <div className="shrink-0">
                {isAuthor ? (
                  <button
                    onClick={() => idea.workspaceId && navigateToWorkspace(idea.workspaceId)}
                    className="px-3 py-1 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-[11px] font-bold flex items-center space-x-1"
                  >
                    <FolderKanban size={12} />
                    <span>Workspace</span>
                    {pendingRequestsCount > 0 && (
                      <span className="ml-1 px-1.5 rounded-full bg-white text-[#1DA1F2] text-[10px]">
                        {pendingRequestsCount}
                      </span>
                    )}
                  </button>
                ) : myJoinRequest ? (
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] text-[#657786] dark:text-[#8899A6] inline-flex items-center space-x-1">
                    <ShieldCheck size={12} className="text-[#1DA1F2]" />
                    <span>{myJoinRequest.status === 'accepted' ? 'Joined' : 'Requested'}</span>
                  </span>
                ) : (
                  <button
                    onClick={() => setJoinRequestModalIdea(idea)}
                    className="px-3 py-1 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-[11px] font-bold flex items-center space-x-1"
                  >
                    <span>Join Team</span>
                    <ArrowRight size={12} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Classic Twitter Action Bar */}
          <div className="flex items-center justify-between mt-2.5 pt-1 text-[#657786] dark:text-[#8899A6]">
            <div className="flex items-center space-x-5 sm:space-x-7">
              <button
                onClick={() => setShowComments(!showComments)}
                className="flex items-center space-x-1.5 text-xs hover:text-[#1DA1F2] transition-colors"
                title="Replies & Discussion"
              >
                <MessageSquare size={15} />
                <span>{(idea.comments || []).length}</span>
              </button>

              <button
                onClick={() => toggleLikeIdea(idea.id)}
                className={`flex items-center space-x-1.5 text-xs transition-colors ${
                  isLiked ? 'text-[#E0245E] font-semibold' : 'hover:text-[#E0245E]'
                }`}
                title="Like"
              >
                <Heart size={15} className={isLiked ? 'fill-[#E0245E] text-[#E0245E]' : ''} />
                <span>{idea.likesCount || 0}</span>
              </button>

              <button
                onClick={() => toggleBookmarkIdea(idea.id)}
                className={`flex items-center space-x-1.5 text-xs transition-colors ${
                  isBookmarked ? 'text-[#1DA1F2] font-semibold' : 'hover:text-[#1DA1F2]'
                }`}
                title="Bookmark"
              >
                <Bookmark size={15} className={isBookmarked ? 'fill-[#1DA1F2] text-[#1DA1F2]' : ''} />
                <span>{idea.bookmarksCount || 0}</span>
              </button>

              <button
                onClick={handleShare}
                className="flex items-center space-x-1 text-xs hover:text-[#1DA1F2] transition-colors"
                title="Share"
              >
                {copied ? <Check size={15} className="text-[#1DA1F2]" /> : <Share2 size={15} />}
              </button>
            </div>

            {!compact && (
              <div className="flex items-center space-x-1">
                {idea.workspaceId && (
                  <button
                    onClick={() => navigateToWorkspace(idea.workspaceId)}
                    className="p-1.5 rounded-full hover:bg-[#E8F5FE] dark:hover:bg-[#192734] hover:text-[#1DA1F2] transition-colors"
                    title="Open Project Workspace"
                  >
                    <FolderKanban size={14} />
                  </button>
                )}

                <button
                  onClick={() => openReportModal('idea', idea.id, idea.authorId)}
                  className="p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-500 transition-colors"
                  title="Report"
                >
                  <ShieldAlert size={14} />
                </button>

                {(isAuthor || currentUser?.role === 'admin') && (
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this idea?')) {
                        deleteIdea(idea.id);
                      }
                    }}
                    className="p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-500 transition-colors"
                    title="Delete idea"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Inline Comments Thread */}
          {showComments && (
            <div className="mt-3 pt-2.5 border-t border-[#E1E8ED] dark:border-[#38444D] space-y-2.5">
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {idea.comments && idea.comments.length > 0 ? (
                  idea.comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="p-2.5 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-xs space-y-1"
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
                          <span className="font-bold text-[#14171A] dark:text-white hover:underline">
                            {comment.authorName}
                          </span>
                          <span className="text-[11px] text-[#657786] dark:text-[#8899A6]">
                            @{comment.authorUsername}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#657786] dark:text-[#8899A6]">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-[#14171A] dark:text-[#E1E8ED] pl-7 leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#657786] dark:text-[#8899A6] italic">
                    No replies yet. Start the conversation!
                  </p>
                )}
              </div>

              <form onSubmit={handleCommentSubmit} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 text-xs px-3 py-1.5 rounded-full bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-[#14171A] dark:text-white focus:outline-none focus:border-[#1DA1F2]"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim()}
                  className="px-3.5 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold disabled:opacity-40 flex items-center space-x-1 shrink-0"
                >
                  <Send size={11} />
                  <span>Reply</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
