import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FolderKanban,
  MessageSquare,
  Ban,
  RotateCcw,
  Trash2,
  Eye,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import api from '../lib/api';

export default function AdminView() {
  const { currentUser, showToast } = useApp();
  const [metrics, setMetrics] = useState(null);
  const [reports, setReports] = useState([]);
  const [actions, setActions] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState('reports'); // 'reports' | 'users' | 'audit'

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [mRes, rRes, aRes, uRes] = await Promise.all([
        api.admin.getMetrics(),
        api.admin.getReports('all'),
        api.admin.getModerationActions(),
        api.users.getAll()
      ]);
      setMetrics(mRes.metrics);
      setReports(rRes.reports || []);
      setActions(aRes.actions || []);
      setUsersList(uRes.users || []);
    } catch (err) {
      showToast(err.message || 'Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleResolveReport = async (reportId, action) => {
    try {
      await api.admin.resolveReport(reportId, action);
      showToast(`Report resolved with action: ${action}`);
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to resolve report');
    }
  };

  const handleSuspendUser = async (userId, userName) => {
    try {
      await api.admin.suspendUser(userId, 'Administrative action taken via Admin Dashboard');
      showToast(`Account for ${userName} has been suspended.`);
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to suspend user');
    }
  };

  const handleRestoreUser = async (userId, userName) => {
    try {
      await api.admin.restoreUser(userId);
      showToast(`Account for ${userName} has been restored.`);
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to restore user');
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#F5F8FA] dark:bg-[#192734] mx-auto flex items-center justify-center text-zinc-900 dark:text-zinc-100">
          <ShieldAlert size={24} />
        </div>
        <h3 className="font-extrabold text-base">Access Restricted</h3>
        <p className="text-xs text-zinc-500 max-w-sm mx-auto">
          The Admin Moderation Dashboard is reserved for authorized AIET Mijar Innovation Cell faculty and administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E1E8ED] dark:border-[#38444D]">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="font-black text-xl tracking-tight text-zinc-900 dark:text-zinc-100">
              Admin & Moderation Dashboard
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900 text-white dark:bg-white dark:text-black">
              AIET CELL
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Campus oversight, content safety, and student verification management
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="p-2 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors"
          title="Refresh metrics"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Metrics Grid */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
            <div className="flex items-center justify-between text-zinc-500 text-xs">
              <span>Total Students</span>
              <Users size={15} />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
              {metrics.totalStudents}
            </div>
            <div className="text-[11px] text-zinc-400">
              {metrics.verifiedAccounts} Dual-Verified (Email+SMS)
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
            <div className="flex items-center justify-between text-zinc-500 text-xs">
              <span>Published Ideas</span>
              <Lightbulb size={15} />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
              {metrics.totalIdeas}
            </div>
            <div className="text-[11px] text-zinc-400">
              Across 11 AIET courses
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
            <div className="flex items-center justify-between text-zinc-500 text-xs">
              <span>Active Workspaces</span>
              <FolderKanban size={15} />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
              {metrics.activeProjects}
            </div>
            <div className="text-[11px] text-zinc-400">
              Cross-branch teams
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
            <div className="flex items-center justify-between text-zinc-500 text-xs">
              <span>Pending Reports</span>
              <AlertTriangle size={15} />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
              {metrics.pendingReports}
            </div>
            <div className="text-[11px] text-zinc-400">
              {metrics.suspendedAccounts} Suspended Accounts
            </div>
          </div>
        </div>
      )}

      {/* Sub-Navigation */}
      <div className="flex border-b border-[#E1E8ED] dark:border-[#38444D] space-x-6 text-xs font-bold">
        <button
          onClick={() => setSubTab('reports')}
          className={`pb-3 transition-colors relative ${
            subTab === 'reports'
              ? 'text-zinc-900 dark:text-white border-b-2 border-black dark:border-white'
              : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
          }`}
        >
          Reports & Flags ({reports.filter(r => r.status === 'pending').length})
        </button>

        <button
          onClick={() => setSubTab('users')}
          className={`pb-3 transition-colors relative ${
            subTab === 'users'
              ? 'text-zinc-900 dark:text-white border-b-2 border-black dark:border-white'
              : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
          }`}
        >
          Student Accounts ({usersList.length})
        </button>

        <button
          onClick={() => setSubTab('audit')}
          className={`pb-3 transition-colors relative ${
            subTab === 'audit'
              ? 'text-zinc-900 dark:text-white border-b-2 border-black dark:border-white'
              : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
          }`}
        >
          Moderation Audit Log ({actions.length})
        </button>
      </div>

      {/* Tab 1: Reports Management */}
      {subTab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-400 border border-dashed border-[#E1E8ED] dark:border-[#38444D] rounded-2xl">
              No reports filed. Campus environment is safe.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B] space-y-3 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                      {rep.targetType.toUpperCase()}
                    </span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Category: {rep.category}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      rep.status === 'pending'
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {rep.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-300 bg-[#F5F8FA] dark:bg-[#192734] p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/80">
                  "{rep.description}"
                </p>

                <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                  <span>Target ID: {rep.targetId}</span>
                  <span>Filed: {new Date(rep.createdAt).toLocaleDateString()}</span>
                </div>

                {rep.status === 'pending' && (
                  <div className="flex items-center space-x-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                    <button
                      onClick={() => handleResolveReport(rep.id, 'content_removed')}
                      className="px-3 py-1.5 rounded-lg bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-semibold text-xs hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                    >
                      Remove Offending Content
                    </button>
                    <button
                      onClick={() => handleResolveReport(rep.id, 'user_suspended')}
                      className="px-3 py-1.5 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] text-zinc-800 dark:text-zinc-200 font-semibold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      Suspend User
                    </button>
                    <button
                      onClick={() => handleResolveReport(rep.id, 'dismissed')}
                      className="px-3 py-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 text-xs font-semibold"
                    >
                      Dismiss Report
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Student Accounts */}
      {subTab === 'users' && (
        <div className="space-y-2">
          {usersList.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between p-3.5 rounded-2xl border border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B]"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <Avatar user={u} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                      {u.name}
                    </span>
                    <span className="text-[11px] text-zinc-400 truncate">
                      @{u.username}
                    </span>
                    {u.role === 'admin' && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {u.course} • {u.year}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {u.isSuspended ? (
                  <button
                    onClick={() => handleRestoreUser(u.id, u.name)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] text-zinc-800 dark:text-zinc-200 font-semibold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <RotateCcw size={13} />
                    <span>Restore</span>
                  </button>
                ) : u.role !== 'admin' ? (
                  <button
                    onClick={() => handleSuspendUser(u.id, u.name)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] text-zinc-600 dark:text-zinc-400 font-semibold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    <Ban size={13} />
                    <span>Suspend</span>
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Moderation Audit Log */}
      {subTab === 'audit' && (
        <div className="space-y-2">
          {actions.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-400 border border-dashed border-[#E1E8ED] dark:border-[#38444D] rounded-2xl">
              No administrative actions recorded yet.
            </div>
          ) : (
            actions.map((act) => (
              <div
                key={act.id}
                className="p-3.5 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] bg-white dark:bg-[#15202B] flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {act.actionType}
                    </span>
                    <span className="text-zinc-400">on {act.targetType} ({act.targetId})</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Reason: {act.reason}
                  </p>
                </div>
                <div className="text-[10px] text-zinc-400">
                  {new Date(act.createdAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
