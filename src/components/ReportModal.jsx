import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ReportModal() {
  const {
    showReportModal,
    setShowReportModal,
    reportTarget,
    submitReport,
    blockUser,
    showToast
  } = useApp();

  const [category, setCategory] = useState('Harassment');
  const [description, setDescription] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!showReportModal || !reportTarget) return null;

  const categories = [
    'Harassment',
    'Spam',
    'Fake accounts',
    'Inappropriate content',
    'Intellectual property concerns',
    'Misuse of the platform',
    'Other'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      showToast('Please provide a brief description for this report.');
      return;
    }

    setLoading(true);
    try {
      await submitReport({
        targetType: reportTarget.type, // 'user' | 'idea' | 'comment' | 'message'
        targetId: reportTarget.id,
        category,
        description: description.trim()
      });

      if (alsoBlock && reportTarget.userId) {
        await blockUser(reportTarget.userId);
      }

      setShowReportModal(false);
      setDescription('');
      setAlsoBlock(false);
    } catch (err) {
      showToast(err.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-3xl p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-[#E1E8ED] dark:border-[#38444D]">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[#F5F8FA] dark:bg-[#192734] text-zinc-900 dark:text-zinc-100">
              <ShieldAlert size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                Report {reportTarget.type.charAt(0).toUpperCase() + reportTarget.type.slice(1)}
              </h3>
              <p className="text-[11px] text-zinc-500">
                Campus safety & AIET code of conduct review
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowReportModal(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Reason for Report
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Additional Details / Evidence
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what occurred so the AIET moderation team can investigate..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 resize-none"
            />
          </div>

          {reportTarget.userId && (
            <label className="flex items-center space-x-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={alsoBlock}
                onChange={(e) => setAlsoBlock(e.target.checked)}
                className="w-4 h-4 rounded border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-zinc-100 focus:ring-zinc-500"
              />
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                Also block this user from contacting me
              </span>
            </label>
          )}

          <div className="flex items-center space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setShowReportModal(false)}
              className="flex-1 py-2.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] font-semibold text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
