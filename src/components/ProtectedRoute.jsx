import React from 'react';
import { useApp } from '../context/AppContext';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { currentUser, authLoading, setShowAuthModal } = useApp();

  if (authLoading) {
    return (
      <div className="p-8 space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        <div className="h-32 w-full bg-zinc-100 dark:bg-zinc-900 rounded-2xl" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="p-8 md:p-12 text-center max-w-md mx-auto space-y-4 my-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="w-12 h-12 rounded-2xl bg-black dark:bg-white text-white dark:text-black mx-auto flex items-center justify-center">
          <Lock size={22} />
        </div>
        <h2 className="text-lg font-black text-zinc-900 dark:text-white">Sign in required</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          This page is restricted to verified AIET Mijar students. Sign in or create an account to continue.
        </p>
        <button
          onClick={() => setShowAuthModal(true)}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:opacity-90 transition-opacity"
        >
          <LogIn size={15} />
          <span>Sign In / Register</span>
        </button>
      </div>
    );
  }

  if (requireAdmin && currentUser.role !== 'admin') {
    return (
      <div className="p-8 md:p-12 text-center max-w-md mx-auto space-y-4 my-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="w-12 h-12 rounded-2xl bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white mx-auto flex items-center justify-center">
          <ShieldAlert size={22} />
        </div>
        <h2 className="text-lg font-black text-zinc-900 dark:text-white">Administrator Access Required</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Only authorized AIET Innovation Cell administrators can access moderation tools.
        </p>
      </div>
    );
  }

  return children;
}
