import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import { validateAndProcessImage } from '../utils/imageUtils';
import api from '../lib/api';
import {
  Settings,
  User,
  Lock,
  Sun,
  Moon,
  Camera,
  Trash2,
  LogOut,
  Shield,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function SettingsView() {
  const {
    currentUser,
    courses,
    theme,
    toggleTheme,
    updateProfile,
    updateProfilePhoto,
    removeProfilePhoto,
    blockedUserIds,
    users,
    unblockUser,
    logout,
    showToast
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [course, setCourse] = useState(currentUser?.course || courses[0]?.name || '');
  const [year, setYear] = useState(currentUser?.year || '1st Year');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [skillsInput, setSkillsInput] = useState((currentUser?.skills || []).join(', '));
  const [interestsInput, setInterestsInput] = useState((currentUser?.interests || []).join(', '));
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [photoErr, setPhotoErr] = useState('');
  const fileInputRef = useRef(null);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        course,
        year,
        bio: bio.trim(),
        skills: skillsInput.split(',').map(s => s.trim()).filter(Boolean),
        interests: interestsInput.split(',').map(i => i.trim()).filter(Boolean)
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoErr('');
    try {
      const processed = await validateAndProcessImage(file);
      await updateProfilePhoto(processed);
    } catch (err) {
      setPhotoErr(err.message || 'Failed to upload image');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwErr('');
    setPwMsg('');
    setSavingPw(true);
    try {
      const res = await api.auth.changePassword({ currentPassword, newPassword });
      setPwMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated.');
    } catch (err) {
      setPwErr(err.message || 'Failed to update password.');
    } finally {
      setSavingPw(false);
    }
  };

  const blockedUsersList = users.filter(u => blockedUserIds.includes(u.id));

  return (
    <div className="w-full p-4 md:p-6 space-y-6 pb-24">
      <div className="pb-4 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center space-x-2">
            <Settings size={20} />
            <span>Account & Website Settings</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Manage your AIET student profile, photo, security, and appearance
          </p>
        </div>
        <button
          onClick={logout}
          className="px-3.5 py-2 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 flex items-center space-x-1.5"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Appearance */}
      <section className="p-5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Website Theme</h2>
          <p className="text-xs text-zinc-500">
            Currently using {theme === 'dark' ? 'Dark Mode' : 'Light Mode'} across all pages.
          </p>
        </div>
        <button
          onClick={toggleTheme}
          className="px-4 py-2 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold flex items-center space-x-2"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </section>

      {/* Profile Photo */}
      <section className="p-5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
          <Camera size={16} />
          <span>Profile Photo</span>
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar user={currentUser} size="xl" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold"
              >
                Upload New Photo
              </button>
              {currentUser?.avatarUrl && (
                <button
                  type="button"
                  onClick={removeProfilePhoto}
                  className="px-3.5 py-2 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center space-x-1"
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-zinc-500">
              JPEG, PNG, WEBP, or GIF up to 3MB. Stored securely in InsForge Storage.
            </p>
            {photoErr && <p className="text-xs text-zinc-900 dark:text-zinc-100 font-semibold">{photoErr}</p>}
          </div>
        </div>
      </section>

      {/* Edit Profile Details */}
      <form onSubmit={handleSaveProfile} className="p-5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
          <User size={16} />
          <span>Student Profile Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Academic Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="PG / MBA">PG / MBA</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">AIET Course / Branch</label>
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
          >
            {courses.map(c => (
              <option key={c.id || c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Skills (comma separated)</label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, Python, IoT, CAD"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Interests (comma separated)</label>
            <input
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              placeholder="AgriTech, Robotics, AI"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <p className="text-[11px] text-zinc-500">
            Email & mobile remain private and are never shown to other students.
          </p>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="p-5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
          <Lock size={16} />
          <span>Security & Password</span>
        </h2>

        {pwErr && (
          <div className="p-3 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-xs flex items-center space-x-2">
            <AlertCircle size={14} />
            <span>{pwErr}</span>
          </div>
        )}
        {pwMsg && (
          <div className="p-3 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-xs flex items-center space-x-2">
            <CheckCircle2 size={14} />
            <span>{pwMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white"
            required
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white"
            required
          />
        </div>

        <button
          type="submit"
          disabled={savingPw}
          className="px-4 py-2 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900"
        >
          {savingPw ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      {/* Blocked Users */}
      <section className="p-5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] space-y-3">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
          <Shield size={16} />
          <span>Blocked Users ({blockedUsersList.length})</span>
        </h2>
        {blockedUsersList.length === 0 ? (
          <p className="text-xs text-zinc-500">You have not blocked any users.</p>
        ) : (
          <div className="space-y-2">
            {blockedUsersList.map(u => (
              <div key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D]">
                <span className="text-xs font-semibold">{u.name} (@{u.username})</span>
                <button
                  onClick={() => unblockUser(u.id)}
                  className="text-xs font-bold px-3 py-1 rounded-lg border border-[#E1E8ED] dark:border-[#38444D]"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
