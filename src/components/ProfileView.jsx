import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import IdeaCard from './IdeaCard';
import Avatar from './Avatar';
import { validateAndProcessImage } from '../utils/imageUtils';
import {
  GraduationCap,
  MapPin,
  Edit3,
  MessageCircle,
  FolderKanban,
  Lightbulb,
  Bookmark,
  X,
  Upload,
  Camera,
  Trash2,
  AlertCircle,
  MessageSquare,
  Image as ImageIcon,
  ArrowLeft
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
    navigateToIdea,
    setShowAuthModal,
    setActiveTab
  } = useApp();

  const [activeTab, setProfileTab] = useState('ideas'); // 'ideas' | 'replies' | 'media' | 'projects' | 'saved'
  const [showEditModal, setShowEditModal] = useState(false);

  const profileUser = routeUsername
    ? users.find(u => u.username?.toLowerCase() === routeUsername.toLowerCase()) ||
      (currentUser?.username?.toLowerCase() === routeUsername.toLowerCase() ? currentUser : null)
    : (activeProfileUserId ? users.find(u => u.id === activeProfileUserId) : currentUser);

  if (!profileUser) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-sm font-bold text-[#14171A] dark:text-white">
          {routeUsername ? `Student @${routeUsername} not found.` : 'Sign in to view your student profile.'}
        </p>
        {!currentUser && !routeUsername && (
          <button
            onClick={() => setShowAuthModal(true)}
            className="px-5 py-2 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold"
          >
            Sign In / Register
          </button>
        )}
      </div>
    );
  }

  const isMe = currentUser?.id === profileUser.id;

  const [bioInput, setBioInput] = useState(profileUser.bio || '');
  const [skillsInput, setSkillsInput] = useState((profileUser.skills || []).join(', '));
  const [interestsInput, setInterestsInput] = useState((profileUser.interests || []).join(', '));
  const [avatarPreview, setAvatarPreview] = useState(profileUser.avatarUrl || null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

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

  const postedIdeas = ideas.filter(i => i.authorId === profileUser.id);
  const mediaIdeas = postedIdeas.filter(i => !!i.imageUrl);
  const userReplies = ideas.flatMap(idea =>
    (idea.comments || [])
      .filter(c => c.authorId === profileUser.id)
      .map(c => ({ ...c, ideaTitle: idea.title, ideaId: idea.id }))
  );
  const collaboratedWorkspaces = workspaces.filter(w =>
    (w.members || []).some(m => m.studentId === profileUser.id)
  );
  const savedIdeas = ideas.filter(i => i.bookmarkedByMe);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const skillsArr = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
    const interestsArr = interestsInput.split(',').map(s => s.trim()).filter(Boolean);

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
      {/* Classic Twitter Sticky Profile Top Bar */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#15202B]/95 backdrop-blur border-b border-[#E1E8ED] dark:border-[#38444D] px-4 py-2 flex items-center space-x-4">
        <button
          onClick={() => setActiveTab('home')}
          className="p-1.5 rounded-full hover:bg-[#E8F5FE] dark:hover:bg-[#192734] text-[#1DA1F2]"
          title="Back to Home"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-sm font-extrabold text-[#14171A] dark:text-white leading-tight">
            {profileUser.name}
          </h2>
          <p className="text-[11px] text-[#657786] dark:text-[#8899A6]">
            {postedIdeas.length} {postedIdeas.length === 1 ? 'Idea' : 'Ideas'}
          </p>
        </div>
      </div>

      {/* Profile Header & Banner */}
      <div className="border-b border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B]">
        {/* Classic Twitter Blue Banner */}
        <div className="h-36 sm:h-44 bg-[#1DA1F2] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#1A91DA] via-[#1DA1F2] to-[#4AB3F4] opacity-90" />
          <div className="absolute bottom-2.5 right-4 text-[10px] font-semibold text-white/85 tracking-wide">
            IDEON · AIET Mijar
          </div>
        </div>

        {/* Profile Details */}
        <div className="px-4 sm:px-5 pb-4 space-y-3">
          <div className="flex items-end justify-between -mt-12 sm:-mt-14 relative z-10">
            {/* Overlapping Circular Avatar */}
            <div className="relative group">
              <Avatar
                user={profileUser}
                size="2xl"
                className="ring-4 ring-white dark:ring-[#15202B] shadow-md"
              />
              {isMe && (
                <button
                  onClick={openEditModal}
                  aria-label="Change profile photo"
                  title="Change profile photo"
                  className="absolute bottom-0.5 right-0.5 p-1.5 rounded-full bg-[#1DA1F2] text-white shadow-md hover:bg-[#1A91DA] transition-colors"
                >
                  <Camera size={14} />
                </button>
              )}
            </div>

            {/* Action Button */}
            <div className="pt-2">
              {isMe ? (
                <button
                  onClick={openEditModal}
                  className="px-4 py-1.5 rounded-full border border-[#1DA1F2] text-[#1DA1F2] hover:bg-[#E8F5FE] dark:hover:bg-[#192734] font-bold text-xs flex items-center space-x-1.5 transition-colors"
                >
                  <Edit3 size={13} />
                  <span>Edit profile</span>
                </button>
              ) : (
                <button
                  onClick={() => startConversationWith(profileUser.id)}
                  className="px-4 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs flex items-center space-x-1.5 transition-colors"
                >
                  <MessageCircle size={14} />
                  <span>Message</span>
                </button>
              )}
            </div>
          </div>

          {/* Name & @handle */}
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#14171A] dark:text-white leading-tight">
              {profileUser.name}
            </h1>
            <p className="text-xs text-[#657786] dark:text-[#8899A6]">
              @{profileUser.username}
            </p>
          </div>

          {/* Bio */}
          {profileUser.bio && (
            <p className="text-xs sm:text-[13px] text-[#14171A] dark:text-[#E1E8ED] leading-relaxed max-w-2xl">
              {profileUser.bio}
            </p>
          )}

          {/* Course, Year, Location */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#657786] dark:text-[#8899A6]">
            <span className="flex items-center space-x-1 text-[#14171A] dark:text-[#E1E8ED] font-medium">
              <GraduationCap size={14} className="text-[#1DA1F2]" />
              <span>{profileUser.course} · {profileUser.year}</span>
            </span>
            <span className="flex items-center space-x-1">
              <MapPin size={13} />
              <span>AIET Campus, Mijar</span>
            </span>
          </div>

          {/* Skills & Interests */}
          {((profileUser.skills?.length > 0) || (profileUser.interests?.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {(profileUser.skills || []).map((skill, idx) => (
                <span
                  key={`s-${idx}`}
                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F5F8FA] dark:bg-[#192734] text-[#14171A] dark:text-[#E1E8ED] border border-[#E1E8ED] dark:border-[#38444D]"
                >
                  {skill}
                </span>
              ))}
              {(profileUser.interests || []).map((interest, idx) => (
                <span
                  key={`i-${idx}`}
                  className="text-[11px] font-medium text-[#1DA1F2]"
                >
                  #{interest}
                </span>
              ))}
            </div>
          )}

          {/* Classic Twitter Inline Stats */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs">
            <span>
              <strong className="text-[#14171A] dark:text-white">{postedIdeas.length}</strong>{' '}
              <span className="text-[#657786] dark:text-[#8899A6]">Ideas</span>
            </span>
            <span>
              <strong className="text-[#14171A] dark:text-white">{collaboratedWorkspaces.length}</strong>{' '}
              <span className="text-[#657786] dark:text-[#8899A6]">Projects</span>
            </span>
            <span>
              <strong className="text-[#14171A] dark:text-white">{userReplies.length}</strong>{' '}
              <span className="text-[#657786] dark:text-[#8899A6]">Replies</span>
            </span>
            <span>
              <strong className="text-[#14171A] dark:text-white">{profileUser.stats?.karma || 150}</strong>{' '}
              <span className="text-[#657786] dark:text-[#8899A6]">Karma</span>
            </span>
          </div>
        </div>

        {/* Classic Twitter Profile Tabs */}
        <div className="flex border-t border-[#E1E8ED] dark:border-[#38444D] overflow-x-auto no-scrollbar">
          {[
            { id: 'ideas', label: `Ideas (${postedIdeas.length})`, icon: Lightbulb },
            { id: 'replies', label: `Replies (${userReplies.length})`, icon: MessageSquare },
            { id: 'media', label: `Media (${mediaIdeas.length})`, icon: ImageIcon },
            { id: 'projects', label: `Projects (${collaboratedWorkspaces.length})`, icon: FolderKanban },
            ...(isMe ? [{ id: 'saved', label: `Saved (${savedIdeas.length})`, icon: Bookmark }] : [])
          ].map(tab => {
            const Icon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setProfileTab(tab.id)}
                className={`flex-1 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center justify-center space-x-1.5 ${
                  isTabActive
                    ? 'border-[#1DA1F2] text-[#1DA1F2]'
                    : 'border-transparent text-[#657786] dark:text-[#8899A6] hover:bg-[#F5F8FA] dark:hover:bg-[#192734]'
                }`}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Contents */}
      <div>
        {activeTab === 'ideas' && (
          postedIdeas.length > 0 ? (
            postedIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} />)
          ) : (
            <div className="p-12 text-center text-[#657786] dark:text-[#8899A6] text-xs">
              No ideas published yet.
            </div>
          )
        )}

        {activeTab === 'replies' && (
          userReplies.length > 0 ? (
            <div className="divide-y divide-[#E1E8ED] dark:divide-[#38444D]">
              {userReplies.map(reply => (
                <div
                  key={reply.id}
                  onClick={() => navigateToIdea(reply.ideaId)}
                  className="px-4 py-3 hover:bg-[#F5F8FA] dark:hover:bg-[#192734] cursor-pointer space-y-1"
                >
                  <p className="text-[11px] text-[#657786] dark:text-[#8899A6]">
                    Replying to <span className="text-[#1DA1F2] font-semibold">{reply.ideaTitle}</span>
                  </p>
                  <p className="text-xs text-[#14171A] dark:text-[#E1E8ED]">{reply.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-[#657786] dark:text-[#8899A6] text-xs">
              No replies yet.
            </div>
          )
        )}

        {activeTab === 'media' && (
          mediaIdeas.length > 0 ? (
            mediaIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} />)
          ) : (
            <div className="p-12 text-center text-[#657786] dark:text-[#8899A6] text-xs">
              No media or schematic images posted yet.
            </div>
          )
        )}

        {activeTab === 'projects' && (
          <div className="p-4 space-y-3">
            {collaboratedWorkspaces.map(ws => (
              <div
                key={ws.id}
                onClick={() => navigateToWorkspace(ws.id)}
                className="p-4 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B] hover:border-[#1DA1F2] cursor-pointer space-y-1.5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-[#14171A] dark:text-white">
                    {ws.title}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5FE] dark:bg-[#192734] text-[#1DA1F2]">
                    {ws.stage}
                  </span>
                </div>
                <p className="text-xs text-[#657786] dark:text-[#8899A6]">
                  {ws.description}
                </p>
                <div className="pt-1 flex items-center justify-between text-xs text-[#657786] dark:text-[#8899A6]">
                  <span>{(ws.members || []).length} team members</span>
                  <span className="font-bold text-[#1DA1F2]">Open Workspace →</span>
                </div>
              </div>
            ))}
            {collaboratedWorkspaces.length === 0 && (
              <div className="p-12 text-center text-[#657786] dark:text-[#8899A6] text-xs">
                Not a member of any project workspace yet.
              </div>
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          savedIdeas.length > 0 ? (
            savedIdeas.map(idea => <IdeaCard key={idea.id} idea={idea} />)
          ) : (
            <div className="p-12 text-center text-[#657786] dark:text-[#8899A6] text-xs">
              No bookmarked ideas yet.
            </div>
          )
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form onSubmit={handleSaveProfile} className="w-full max-w-lg bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-2xl p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-[#E1E8ED] dark:border-[#38444D]">
              <h3 className="font-extrabold text-base text-[#14171A] dark:text-white">
                Edit Profile &amp; Photo
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1 rounded-full text-[#657786] hover:text-[#1DA1F2]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] space-y-3">
              <span className="text-xs font-bold text-[#14171A] dark:text-white block">
                Profile Photo
              </span>

              <div className="flex items-center space-x-4">
                <Avatar
                  user={{
                    name: profileUser.name,
                    avatar: profileUser.avatar,
                    avatarUrl: avatarPreview
                  }}
                  size="xl"
                  className="ring-2 ring-[#1DA1F2]/40"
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
                      className="px-3.5 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold cursor-pointer flex items-center space-x-1.5 shrink-0"
                    >
                      <Upload size={13} />
                      <span>{avatarPreview ? 'Replace Photo' : 'Upload Picture'}</span>
                    </label>

                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3 py-1.5 rounded-full border border-[#E1E8ED] dark:border-[#38444D] text-[#657786] dark:text-[#8899A6] text-xs font-semibold hover:text-red-500 flex items-center space-x-1"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#657786] dark:text-[#8899A6]">
                    Supports JPG, PNG, WEBP (under 3MB).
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
              <label className="text-xs font-bold text-[#14171A] dark:text-[#E1E8ED]">
                Bio
              </label>
              <textarea
                rows={3}
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-[#14171A] dark:text-white focus:outline-none focus:border-[#1DA1F2]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#14171A] dark:text-[#E1E8ED]">
                Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="Python, React, SolidWorks, KiCAD..."
                className="w-full px-3 py-2 rounded-lg text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-[#14171A] dark:text-white focus:outline-none focus:border-[#1DA1F2]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#14171A] dark:text-[#E1E8ED]">
                Interests (comma separated)
              </label>
              <input
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                placeholder="AgriTech, Web3, Robotics, Sustainable Civil..."
                className="w-full px-3 py-2 rounded-lg text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-[#14171A] dark:text-white focus:outline-none focus:border-[#1DA1F2]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end space-x-2 border-t border-[#E1E8ED] dark:border-[#38444D]">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-1.5 text-xs font-semibold text-[#657786] hover:text-[#14171A] dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs"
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
