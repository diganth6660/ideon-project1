import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import RightSidebar from './components/RightSidebar';
import FeedView from './components/FeedView';
import ExploreView from './components/ExploreView';
import CoursesView from './components/CoursesView';
import CreateIdeaView from './components/CreateIdeaView';
import IdeaDetailView from './components/IdeaDetailView';
import WorkspaceView from './components/WorkspaceView';
import MessagesView from './components/MessagesView';
import NotificationsView from './components/NotificationsView';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';
import AdminView from './components/AdminView';
import ProtectedRoute from './components/ProtectedRoute';
import CreateIdeaModal from './components/CreateIdeaModal';
import JoinRequestModal from './components/JoinRequestModal';
import AuthModal from './components/AuthModal';
import OnboardingModal from './components/OnboardingModal';
import ReportModal from './components/ReportModal';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const { toastMessage, theme, viewMode, activeTab } = useApp();
  const isDeckHome = viewMode === 'deck' && activeTab === 'home';

  return (
    <div
      className={`${theme === 'dark' ? 'dark ' : ''}min-h-screen bg-[#E6ECF0] dark:bg-[#10171E] text-[#14171A] dark:text-[#F5F8FA] flex justify-center transition-colors duration-150 overflow-x-hidden`}
    >
      <div className={`w-full ${isDeckHome ? 'max-w-[1600px]' : 'max-w-7xl'} flex flex-col md:flex-row min-h-screen`}>
        {/* Left Column: Classic Twitter Navigation */}
        <Navigation />

        {/* Center Column: URL-Routed pages */}
        <main
          className={`flex-1 min-w-0 bg-white dark:bg-[#15202B] border-r border-[#E1E8ED] dark:border-[#38444D] min-h-screen pb-16 md:pb-0`}
        >
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<FeedView />} />
            <Route path="/explore" element={<ExploreView />} />
            <Route path="/courses" element={<CoursesView />} />
            <Route path="/ideas/:ideaId" element={<IdeaDetailView />} />
            <Route
              path="/create"
              element={
                <ProtectedRoute>
                  <CreateIdeaView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/collaboration"
              element={
                <ProtectedRoute>
                  <WorkspaceView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:projectId"
              element={
                <ProtectedRoute>
                  <WorkspaceView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MessagesView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsView />
                </ProtectedRoute>
              }
            />
            <Route path="/bookmarks" element={<FeedView bookmarksOnly />} />
            <Route path="/profile" element={<ProfileView />} />
            <Route path="/profile/:username" element={<ProfileView />} />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminView />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>

        {/* Right Column: Search, Discovery, Trending (hidden in TweetDeck multi-column mode on Home) */}
        {!isDeckHome && <RightSidebar />}
      </div>

      {/* Global Modals */}
      <CreateIdeaModal />
      <JoinRequestModal />
      <AuthModal />
      <OnboardingModal />
      <ReportModal />

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-18 md:bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-2.5 rounded-full bg-[#1DA1F2] text-white font-semibold text-xs shadow-xl animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 size={15} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
