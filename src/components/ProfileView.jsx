import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import IdeaCard from './IdeaCard';
import Avatar from './Avatar';
import { validateAndProcessImage } from '../utils/imageUtils';
import {
  User,
  GraduationCap,
  MapPin,
  Calendar,
  Sparkles,
  Edit3,
  MessageCircle,
  FolderKanban,
  Lightbulb,
  Bookmark,
  CheckCircle2,
  X,
  Upload,
  Camera,
  Trash2,
  AlertCircle
} from 'lucide-react';

export default function ProfileView() {
  const { username: routeUsername } = useParams();
  const {
    activeProfileUserId,
    currentUser,
    users,
    ideas,
    workspaces,
    startConversationWith,
    updateProfile,
    navigateToWorkspace,
    setShowAuthModal
  } = useApp();

  const [activeTab, setActiveTab] = useState('ideas'); // 'ideas' | 'projects' | 'saved'
  const [showEditModal, setShowEditModal] = useState(false);

  // Determine which student profile to display
  const profileUser = routeUsername
    ? users.find(u => u.username?.toLowerCase() === routeUsername.toLowerCase()) || (currentUser?.username?.toLowerCase() === routeUsername.toLowerCase() ? currentUser : null)
    : (activeProfileUserId ? users.find(u => u.id === activeProfileUserId) : currentUser);

  if (!profileUser) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-sm font-bold text-zinc-900 dark:text-white">
          {routeUsername ? `Student @${routeUsername} not found.` : 'Sign in to view your student profile.'}
        </p>
        {!currentUser && !routeUsername && (
          <button
            onClick={() => setShowAuthModal(true)}
            className="px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold"
          >
            Sign In / Register
          </button>
        )}
      </div>
    );
  }

  const isMe = currentUser?.id === profileUser.id;

  // Edit form state
  const [bioInput, setBioInput] = useState(profileUser.bio || '');
  const [skillsInput, setSkillsInput] = useState((profileUser.skills || []).join(', '));
  const [interestsInput, setInterestsInput] = useState((profileUser.interests || []).join(', '));
  const [avatarPreview, setAvatarPreview] = useState(profileUser.avatarUrl || null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // Sync state when edit modal opens
  const openEditModal = () => {
    setBioInput(profileUser.bio || '');
    setSkillsInput((profileUser.skills || []).join(', '));
    setInterestsInput((profileUser.interests || []).join(', '));
    setAvatarPreview(profileUser.avatarUrl || null);
    setUploadError('');
    setShowEditModal(true);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadError('');
      const dataUrl = await validateAndProcessImage(file);
      setAvatarPreview(dataUrl);
    } catch (err) {
      setUploadError(err.message || 'Failed to process image');
    }
  };

  const handleRemovePhoto = () => {
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Ideas posted by this student
  const postedIdeas = ideas.filter(i => i.authorId === profileUser.id);

  // Projects collaborated by this student
  const collaboratedWorkspaces = workspaces.filter(w =>
    w.members.some(m => m.studentId === profileUser.id)
  );

  // Bookmarked ideas (only available for current user)
  const savedIdeas = ideas.filter(i => i.bookmarkedByMe);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const skillsArr = skillsInput
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const interestsArr = interestsInput
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    updateProfile({
      bio: bioInput.trim(),
      skills: skillsArr,
      interests: interestsArr,
      avatarUrl: avatarPreview
    });
    setShowEditModal(false);
  };

  return (
    <div className="w-full pb-20">
      {/* Profile Header Banner */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black">
        {/* Banner Graphic - Monochrome Geometric */}
        <div className="h-32 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 relative px-6 flex items-end pb-3">
          <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            AIET Mijar Student Portfolio • ID #{profileUser.id}
          </div>
        </div>

        {/* Profile Info */}
        <div className="px-5 md:px-6 pb-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 -mt-12">
            {/* Big Avatar */}
            <div className="relative group">
              <Avatar
                user={profileUser}
                size="2xl"
                className="ring-4 ring-white dark:ring-black shadow-lg"
              />
              {isMe && (
                <button
                  onClick={openEditModal}
                  aria-label="Change profile photo"
                  title="Change profile photo"
                  className="absolute bottom-0 right-0 p-1.5 rounded-full bg-black text-white dark:bg-white dark:text-black shadow-md hover:scale-105 transition-transform"
                >
                  <Camera size={14} />
                </button>
              )}
            </div>

            {/* Actions: Edit Profile or Send Message */}
            <div className="flex items-center space-x-2 pt-2 sm:pt-0">
              {isMe ? (
                <button
                  onClick={openEditModal}
                  className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-bold text-xs text-zinc-800 dark:text-zinc-200 flex items-center space-x-1.5 transition-colors"
                >
                  <Edit3 size={13} />
                  <span>Edit Profile & Photo</span>
                </button>
              ) : (
                <button
                  onClick={() => startConversationWith(profileUser.id)}
                  className="px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-xs hover:opacity-90 flex items-center space-x-1.5 transition-colors"
                >
                  <MessageCircle size={14} />
                  <span>Message Student</span>
                </button>
              )}
            </div>
          </div>

          {/* Name, Handle, Department */}
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
              {profileUser.name}
            </h1>
            <p className="text-xs text-zinc-500 font-medium">
              @{profileUser.username}
            </p>
          </div>

          {/* Department & Year Badges */}
          <div className="flex items-center space-x-2 flex-wrap gap-y-1 text-xs">
            <span className="font-semibold px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center space-x-1">
              <GraduationCap size={13} />
              <span>{profileUser.course}</span>
            </span>
            <span className="font-medium px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800">
              {profileUser.year}
            </span>
            <span className="text-zinc-500 flex items-center space-x-1">
              <MapPin size={12} />
              <span>AIET Campus, Mijar</span>
            </span>
          </div>

          {/* Bio */}
          <p className="text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-2xl">
            {profileUser.bio}
          </p>

          {/* Technical Skills */}
          {profileUser.skills && profileUser.skills.length > 0 && (
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Skills & Stacks:
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {profileUser.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interests */}
          {profileUser.interests && profileUser.interests.length > 0 && (
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Interests:
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {profileUser.interests.map((interest, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-mono text-zinc-600 dark:text-zinc-400"
                  >
                    #{interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-center">
              <div className="font-black text-base text-zinc-900 dark:text-white">
                {postedIdeas.length}
              </div>
              <div className="text-[10px] uppercase font-bold text-zinc-500">
                Ideas Posted
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-center">
              <div className="font-black text-base text-zinc-900 dark:text-white">
                {collaboratedWorkspaces.length}
              </div>
              <div className="text-[10px] uppercase font-bold text-zinc-500">
                Workspaces
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-center">
              <div className="font-black text-base text-zinc-900 dark:text-white">
                {profileUser.stats?.karma || 150}
              </div>
              <div className="text-[10px] uppercase font-bold text-zinc-500">
                Karma Points
              </div>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="flex border-t border-zinc-200 dark:border-zinc-800 px-4">
          <button
            onClick={() => setActiveTab('ideas')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors flex items-center space-x-1.5 ${
              activeTab === 'ideas'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Lightbulb size={14} />
            <span>Posted Ideas ({postedIdeas.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors flex items-center space-x-1.5 ${
              activeTab === 'projects'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <FolderKanban size={14} />
            <span>Collaborations ({collaboratedWorkspaces.length})</span>
          </button>

          {isMe && (
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeTab === 'saved'
                  ? 'border-black dark:border-white text-black dark:text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Bookmark size={14} />
              <span>Saved Ideas ({savedIdeas.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Contents */}
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {activeTab === 'ideas' && (
          <div>
            {postedIdeas.length > 0 ? (
              postedIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} />)
            ) : (
              <div className="p-12 text-center text-zinc-500 text-xs">
                No ideas published yet by this student.
              </div>
            )}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="p-4 md:p-6 space-y-3">
            {collaboratedWorkspaces.map(ws => (
              <div
                key={ws.id}
                onClick={() => navigateToWorkspace(ws.id)}
                className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-400 cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-zinc-900 dark:text-white">
                    {ws.title}
                  </h4>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {ws.stage}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {ws.description}
                </p>
                <div className="pt-2 flex items-center justify-between text-xs text-zinc-500">
                  <span>{ws.members.length} team members</span>
                  <span className="font-semibold text-zinc-900 dark:text-white">Open Workspace →</span>
                </div>
              </div>
            ))}
            {collaboratedWorkspaces.length === 0 && (
              <div className="p-12 text-center text-zinc-500 text-xs">
                Not a member of any project workspace yet.
              </div>
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          <div>
            {savedIdeas.length > 0 ? (
              savedIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} />)
            ) : (
              <div className="p-12 text-center text-zinc-500 text-xs">
                No bookmarked ideas yet. Click the bookmark icon on any idea card to save it here.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form onSubmit={handleSaveProfile} className="w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="font-extrabold text-base text-zinc-900 dark:text-white">
                Edit Student Profile & Photo
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-zinc-500 hover:text-black dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Profile Photo Management */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 block">
                Profile Photo
              </span>

              <div className="flex items-center space-x-4">
                {/* Live Preview Avatar */}
                <Avatar
                  user={{
                    name: profileUser.name,
                    avatar: profileUser.avatar,
                    avatarUrl: avatarPreview
                  }}
                  size="xl"
                  className="ring-2 ring-zinc-300 dark:ring-zinc-700"
                />

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      id="profile-photo-upload"
                    />
                    <label
                      htmlFor="profile-photo-upload"
                      className="px-3.5 py-1.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity flex items-center space-x-1.5 shrink-0"
                    >
                      <Upload size={13} />
                      <span>{avatarPreview ? 'Replace Photo' : 'Upload Picture'}</span>
                    </label>

                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center space-x-1"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    Supports JPG, PNG, WEBP (under 3MB). Stored locally in your browser.
                  </p>
                </div>
              </div>

              {uploadError && (
                <div className="text-xs text-red-500 font-medium flex items-center space-x-1 pt-1">
                  <AlertCircle size={13} />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Bio / Project Passions
              </label>
              <textarea
                rows={3}
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="Python, React, SolidWorks, KiCAD..."
                className="w-full px-3 py-2 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Interests (comma separated)
              </label>
              <input
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                placeholder="AgriTech, Web3, Robotics, Sustainable Civil..."
                className="w-full px-3 py-2 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end space-x-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-xs"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
