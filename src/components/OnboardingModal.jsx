import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import { validateAndProcessImage } from '../utils/imageUtils';
import {
  X,
  Sparkles,
  Check,
  ArrowRight,
  Upload,
  Trash2,
  AlertCircle,
  Camera
} from 'lucide-react';

export default function OnboardingModal() {
  const {
    showOnboardingModal,
    setShowOnboardingModal,
    currentUser,
    updateProfile,
    courses
  } = useApp();

  const [step, setStep] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState(currentUser?.course || (courses[0]?.name ?? ''));
  const [selectedYear, setSelectedYear] = useState(currentUser?.year || '3rd Year');
  const [selectedSkills, setSelectedSkills] = useState(currentUser?.skills || []);
  const [selectedInterests, setSelectedInterests] = useState(currentUser?.interests || []);
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatarUrl || null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  if (!showOnboardingModal) return null;

  const popularSkills = [
    'Python', 'PyTorch', 'OpenCV', 'React', 'Node.js',
    'SolidWorks', 'ANSYS', 'AutoCAD', 'ESP32', 'KiCAD',
    'Solidity', 'GIS Mapping', 'BMS Design', 'Figma', 'UI/UX'
  ];

  const popularInterests = [
    'AgriTech', 'Computer Vision', 'Electric Vehicles', 'Drones',
    'CleanTech', 'Blockchain', 'IoT Security', 'Structural Health',
    'Rural Fintech', 'Robotics', 'Speech AI', 'Renewable Energy'
  ];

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

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const toggleInterest = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleFinish = () => {
    updateProfile({
      course: selectedCourse,
      year: selectedYear,
      skills: selectedSkills,
      interests: selectedInterests,
      avatarUrl: avatarPreview
    });
    setShowOnboardingModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-3xl p-6 md:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[#E1E8ED] dark:border-[#38444D]">
          <div className="flex items-center space-x-2">
            <Sparkles size={17} />
            <h3 className="font-extrabold text-base text-zinc-950 dark:text-zinc-50">
              Welcome to IDEON AIET
            </h3>
          </div>
          <button
            onClick={() => setShowOnboardingModal(false)}
            className="text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Progress indicator */}
        <div className="flex items-center space-x-2 text-xs font-bold text-zinc-500">
          <span className={step >= 1 ? 'text-black dark:text-white font-extrabold' : ''}>1. Photo & Branch</span>
          <span>→</span>
          <span className={step >= 2 ? 'text-black dark:text-white font-extrabold' : ''}>2. Technical Skills</span>
          <span>→</span>
          <span className={step >= 3 ? 'text-black dark:text-white font-extrabold' : ''}>3. Interests</span>
        </div>

        {/* Step 1: Profile Photo, Course & Year */}
        {step === 1 && (
          <div className="space-y-4">
            {/* Profile Photo Upload Section */}
            <div className="p-4 rounded-2xl bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 block">
                Student Profile Photo
              </span>

              <div className="flex items-center space-x-4">
                <Avatar
                  user={{
                    name: currentUser.name,
                    avatar: currentUser.avatar,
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
                      id="onboarding-photo-upload"
                    />
                    <label
                      htmlFor="onboarding-photo-upload"
                      className="px-3 py-1.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity flex items-center space-x-1 shrink-0"
                    >
                      <Upload size={12} />
                      <span>{avatarPreview ? 'Change Photo' : 'Upload Photo'}</span>
                    </label>

                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-2.5 py-1.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] text-zinc-700 dark:text-zinc-300 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center space-x-1"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    JPG, PNG, or WEBP under 3MB. Saved locally in browser.
                  </p>
                </div>
              </div>

              {uploadError && (
                <div className="text-xs text-red-500 font-medium flex items-center space-x-1">
                  <AlertCircle size={13} />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>

            {/* Course Dropdown */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Select Your AIET Program
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full p-2.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Year Selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Year of Study
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['1st Year', '2nd Year', '3rd Year', '4th Year', 'MBA 1st Year', 'MBA 2nd Year'].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left ${
                      selectedYear === yr
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                        : 'bg-[#F5F8FA] dark:bg-[#192734] border-[#E1E8ED] dark:border-[#38444D] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs flex items-center space-x-1 shadow-sm"
              >
                <span>Next: Technical Skills</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Skills */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Choose Your Technical Strengths & Tools
              </label>
              <p className="text-xs text-zinc-500">
                Helps other student project leads find you for cross-branch collaborations.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
              {popularSkills.map((skill) => {
                const isSelected = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center space-x-1 ${
                      isSelected
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                        : 'bg-[#F5F8FA] dark:bg-[#192734] border-[#E1E8ED] dark:border-[#38444D] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {isSelected && <Check size={12} />}
                    <span>{skill}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs text-zinc-500 font-semibold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs flex items-center space-x-1 shadow-sm"
              >
                <span>Next: Project Interests</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Interests */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                What Topics & Domains Excite You?
              </label>
              <p className="text-xs text-zinc-500">
                Curates your personalized campus feed and suggestion queue.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
              {popularInterests.map((interest) => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center space-x-1 ${
                      isSelected
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                        : 'bg-[#F5F8FA] dark:bg-[#192734] border-[#E1E8ED] dark:border-[#38444D] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {isSelected && <Check size={12} />}
                    <span>#{interest}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs text-zinc-500 font-semibold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs shadow-md hover:opacity-90"
              >
                Complete & Explore IDEON
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
