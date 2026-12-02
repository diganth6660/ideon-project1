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
  const { toastMessage, theme } = useApp();

  return (
    <div className={`${theme === 'dark' ? 'dark ' : ''}min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 flex justify-center selection:bg-zinc-900 selection:text-white dark:selection:bg-white dark:selection:text-black transition-colors duration-150 overflow-x-hidden`}
      >
      <div className="w-full max-w-7xl flex flex-col md:flex-row min-h-screen">
        {/* Left Column: Navigation & Identity */}
        <Navigation />

        {/* Center Column: URL‑Routed pages */}
        <main className="flex-1 min-w-0 border-r border-zinc-200 dark:border-zinc-800 min-h-screen pb-16 md:pb-0">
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

        {/* Right Column: Search, Discovery, Trending */}
        <RightSidebar />
      </div>

      {/* Global Modals */}
      <CreateIdeaModal />
      <JoinRequestModal />
      <AuthModal />
      <OnboardingModal />
      <ReportModal />

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-18 md:bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-xs shadow-2xl border border-zinc-800 dark:border-zinc-200 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
