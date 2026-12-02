import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  FolderKanban,
  Users,
  CheckSquare,
  MessageSquare,
  TrendingUp,
  Plus,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  UserX,
  AlertCircle,
  Send,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function WorkspaceView() {
  const { projectId } = useParams();
  const {
    workspaces,
    activeWorkspaceId,
    setActiveWorkspaceId,
    currentUser,
    users,
    ideas,
    handleJoinRequestDecision,
    addWorkspaceTask,
    updateTaskStatus,
    addWorkspaceUpdate,
    addWorkspaceDiscussion,
    navigateToProfile
  } = useApp();

  useEffect(() => {
    if (projectId && projectId !== activeWorkspaceId) {
      setActiveWorkspaceId(projectId);
    }
  }, [projectId, activeWorkspaceId, setActiveWorkspaceId]);

  // Active sub-tab inside workspace: 'overview' | 'tasks' | 'updates' | 'discussion'
  const [subTab, setSubTab] = useState('overview');

  // Task form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [newTaskAssignee, setNewTaskAssignee] = useState(currentUser?.id || '');

  // Update form state
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateContent, setUpdateContent] = useState('');

  // Discussion state
  const [chatInput, setChatInput] = useState('');

  const currentWorkspace = workspaces.find(w => w.id === (projectId || activeWorkspaceId)) || workspaces[0];
  const associatedIdea = ideas.find(i => i.id === currentWorkspace?.ideaId);
  const isLead = currentWorkspace?.leadStudentId === currentUser?.id;

  // Filter tasks
  const todoTasks = (currentWorkspace?.tasks || []).filter(t => t.status === 'todo');
  const inProgressTasks = (currentWorkspace?.tasks || []).filter(t => t.status === 'in-progress');
  const doneTasks = (currentWorkspace?.tasks || []).filter(t => t.status === 'done');

  // Incoming join requests for this project
  const incomingRequests = (associatedIdea?.joinRequests || []).filter(r => r.status === 'pending');

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addWorkspaceTask(currentWorkspace.id, newTaskTitle, newTaskPriority, newTaskAssignee);
    setNewTaskTitle('');
  };

  const handlePostUpdate = (e) => {
    e.preventDefault();
    if (!updateTitle.trim() || !updateContent.trim()) return;
    addWorkspaceUpdate(currentWorkspace.id, { title: updateTitle, content: updateContent });
    setUpdateTitle('');
    setUpdateContent('');
    setShowUpdateModal(false);
  };

  const handleSendDiscussion = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    addWorkspaceDiscussion(currentWorkspace.id, chatInput);
    setChatInput('');
  };

  if (!currentWorkspace) {
    return (
      <div className="p-8 text-center text-zinc-500">
        No active workspaces found.
      </div>
    );
  }

  return (
    <div className="w-full pb-20">
      {/* Top Workspace Selector & Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Project Collaboration Workspace
            </span>
            <h1 className="text-base md:text-lg font-black tracking-tight text-zinc-950 dark:text-zinc-50 truncate max-w-md">
              {currentWorkspace.title}
            </h1>
          </div>

          {/* Project Switcher Dropdown */}
          <div className="flex items-center space-x-2">
            <label className="hidden sm:inline text-xs text-zinc-500 font-medium">
              Project:
            </label>
            <select
              value={activeWorkspaceId}
              onChange={(e) => setActiveWorkspaceId(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium focus:outline-none"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex border-t border-zinc-200/80 dark:border-zinc-800/80 px-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSubTab('overview')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
              subTab === 'overview'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Users size={14} />
            <span>Overview & Team ({currentWorkspace.members.length})</span>
            {isLead && incomingRequests.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px]">
                {incomingRequests.length} req
              </span>
            )}
          </button>

          <button
            onClick={() => setSubTab('tasks')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
              subTab === 'tasks'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <CheckSquare size={14} />
            <span>Task Board ({(currentWorkspace.tasks || []).length})</span>
          </button>

          <button
            onClick={() => setSubTab('updates')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
              subTab === 'updates'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <TrendingUp size={14} />
            <span>Milestones & Updates ({(currentWorkspace.updates || []).length})</span>
          </button>

          <button
            onClick={() => setSubTab('discussion')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1.5 ${
              subTab === 'discussion'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <MessageSquare size={14} />
            <span>Team Discussion ({(currentWorkspace.discussions || []).length})</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="p-4 md:p-6 space-y-6">
        {/* SUBTAB 1: OVERVIEW & TEAM */}
        {subTab === 'overview' && (
          <div className="space-y-6">
            {/* Project Summary Banner */}
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                  {currentWorkspace.course}
                </span>
                <span className="text-xs font-mono text-zinc-500">
                  Stage: {currentWorkspace.stage}
                </span>
              </div>

              <p className="text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {currentWorkspace.description}
              </p>

              {currentWorkspace.repoUrl && (
                <div className="flex items-center space-x-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  <span>Repository:</span>
                  <span className="underline">{currentWorkspace.repoUrl}</span>
                </div>
              )}
            </div>

            {/* INCOMING JOIN REQUESTS (Crucial for owner accept/decline requirement) */}
            {isLead && (
              <div className="p-5 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 space-y-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck size={16} />
                    <h3 className="font-extrabold text-sm text-zinc-950 dark:text-zinc-50">
                      Incoming Collaboration Requests ({incomingRequests.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    Review candidate students from other AIET branches
                  </span>
                </div>

                {incomingRequests.length > 0 ? (
                  <div className="space-y-3">
                    {incomingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-xs text-zinc-900 dark:text-white">
                              {req.applicantName}
                            </span>
                            <span className="text-xs text-zinc-500 ml-2">
                              {req.applicantCourse} • {req.applicantYear}
                            </span>
                          </div>
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 self-start sm:self-auto">
                            Role: {req.role}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-700 dark:text-zinc-300 italic pl-1 border-l-2 border-zinc-400 dark:border-zinc-600">
                          "{req.message}"
                        </p>

                        <div className="pt-2 flex items-center justify-end space-x-2 border-t border-zinc-200/60 dark:border-zinc-800">
                          <button
                            onClick={() => handleJoinRequestDecision(associatedIdea.id, req.id, 'declined')}
                            className="px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center space-x-1"
                          >
                            <UserX size={12} />
                            <span>Decline</span>
                          </button>
                          <button
                            onClick={() => handleJoinRequestDecision(associatedIdea.id, req.id, 'accepted')}
                            className="px-3.5 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors flex items-center space-x-1"
                          >
                            <UserCheck size={12} />
                            <span>Accept Collaborator</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 py-1">
                    No pending join requests right now. When students from other courses request to collaborate on this idea, they will appear here for you to accept or decline.
                  </p>
                )}
              </div>
            )}

            {/* Team Members Roster */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-zinc-950 dark:text-zinc-50 flex items-center space-x-2">
                  <Users size={16} />
                  <span>Project Team Members ({currentWorkspace.members.length})</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {currentWorkspace.members.map((member) => {
                  const student = users.find(u => u.id === member.studentId) || {
                    name: 'AIET Collaborator',
                    username: 'student',
                    course: currentWorkspace.course,
                    avatar: 'AC'
                  };
                  return (
                    <div
                      key={member.studentId}
                      className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-2 flex flex-col justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar
                          user={student}
                          size="md"
                          onClick={() => navigateToProfile(student.id)}
                        />
                        <div className="min-w-0">
                          <p
                            onClick={() => navigateToProfile(student.id)}
                            className="font-bold text-xs text-zinc-900 dark:text-white truncate cursor-pointer hover:underline"
                          >
                            {student.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 truncate">
                            {student.course}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {member.role}
                        </span>
                        <span className="text-zinc-400 text-[10px]">
                          Joined {member.joinedAt}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 2: KANBAN TASK BOARD */}
        {subTab === 'tasks' && (
          <div className="space-y-6">
            {/* Add Task Bar */}
            <form onSubmit={handleCreateTask} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">
                  Add New Task to Workspace
                </span>
                <span className="text-[11px] text-zinc-500">
                  Assign to team members
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Task title (e.g. Conduct thermal simulation, test LoRa link)..."
                  className="flex-1 px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
                />

                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value)}
                  className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>

                <select
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
                >
                  {currentWorkspace.members.map((m) => {
                    const u = users.find(user => user.id === m.studentId);
                    return (
                      <option key={m.studentId} value={m.studentId}>
                        {u ? u.name : 'Member'}
                      </option>
                    );
                  })}
                </select>

                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0 flex items-center justify-center space-x-1"
                >
                  <Plus size={14} />
                  <span>Add Task</span>
                </button>
              </div>
            </form>

            {/* Kanban Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Column 1: To Do */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    To Do ({todoTasks.length})
                  </span>
                </div>
                <div className="space-y-2.5 min-h-[140px]">
                  {todoTasks.map((task) => {
                    const assignee = users.find(u => u.id === task.assigneeId);
                    return (
                      <div
                        key={task.id}
                        className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2"
                      >
                        <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                          {task.title}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-zinc-500">
                          <span>{assignee ? assignee.name.split(' ')[0] : 'Assigned'}</span>
                          <span className="font-mono uppercase font-bold text-zinc-600 dark:text-zinc-400">
                            {task.priority}
                          </span>
                        </div>
                        <div className="pt-1.5 flex items-center justify-end border-t border-zinc-100 dark:border-zinc-900">
                          <button
                            onClick={() => updateTaskStatus(currentWorkspace.id, task.id, 'in-progress')}
                            className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200 hover:underline"
                          >
                            Move to In Progress →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {todoTasks.length === 0 && (
                    <p className="text-xs text-zinc-400 text-center py-6">No tasks to do.</p>
                  )}
                </div>
              </div>

              {/* Column 2: In Progress */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    In Progress ({inProgressTasks.length})
                  </span>
                </div>
                <div className="space-y-2.5 min-h-[140px]">
                  {inProgressTasks.map((task) => {
                    const assignee = users.find(u => u.id === task.assigneeId);
                    return (
                      <div
                        key={task.id}
                        className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 space-y-2"
                      >
                        <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                          {task.title}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-zinc-500">
                          <span>{assignee ? assignee.name.split(' ')[0] : 'Assigned'}</span>
                          <span className="font-mono uppercase font-bold text-zinc-600 dark:text-zinc-400">
                            {task.priority}
                          </span>
                        </div>
                        <div className="pt-1.5 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-900 text-[10px]">
                          <button
                            onClick={() => updateTaskStatus(currentWorkspace.id, task.id, 'todo')}
                            className="text-zinc-500 hover:underline"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => updateTaskStatus(currentWorkspace.id, task.id, 'done')}
                            className="font-bold text-zinc-900 dark:text-white hover:underline"
                          >
                            Mark Done ✓
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {inProgressTasks.length === 0 && (
                    <p className="text-xs text-zinc-400 text-center py-6">No tasks in progress.</p>
                  )}
                </div>
              </div>

              {/* Column 3: Done */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    Done ({doneTasks.length})
                  </span>
                </div>
                <div className="space-y-2.5 min-h-[140px]">
                  {doneTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 opacity-85"
                    >
                      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 line-through">
                        {task.title}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400">
                        <span className="flex items-center space-x-1">
                          <CheckCircle2 size={12} />
                          <span>Completed</span>
                        </span>
                        <button
                          onClick={() => updateTaskStatus(currentWorkspace.id, task.id, 'in-progress')}
                          className="hover:underline text-zinc-500"
                        >
                          Reopen
                        </button>
                      </div>
                    </div>
                  ))}
                  {doneTasks.length === 0 && (
                    <p className="text-xs text-zinc-400 text-center py-6">No completed tasks yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 3: PROGRESS UPDATES */}
        {subTab === 'updates' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-zinc-950 dark:text-zinc-50">
                  Project Milestones & Logs
                </h3>
                <p className="text-xs text-zinc-500">
                  Keep faculty, guides, and student teammates updated on project progress.
                </p>
              </div>

              <button
                onClick={() => setShowUpdateModal(true)}
                className="px-3.5 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:opacity-90 flex items-center space-x-1"
              >
                <Plus size={14} />
                <span>Log Milestone</span>
              </button>
            </div>

            {/* Post update modal / inline card */}
            {showUpdateModal && (
              <form onSubmit={handlePostUpdate} className="p-4 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 space-y-3">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">
                  Post Progress Update
                </span>
                <input
                  type="text"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  placeholder="Update title (e.g. Completed PCB routing, achieved 94% accuracy)..."
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={updateContent}
                  onChange={(e) => setUpdateContent(e.target.value)}
                  placeholder="Details, technical measurements, observations..."
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none"
                />
                <div className="flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowUpdateModal(false)}
                    className="px-3 py-1.5 text-xs text-zinc-500 hover:text-black dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold"
                  >
                    Publish Update
                  </button>
                </div>
              </form>
            )}

            {/* Timeline */}
            <div className="relative border-l-2 border-zinc-200 dark:border-zinc-800 ml-3 space-y-6 pl-5">
              {(currentWorkspace.updates || []).map((update) => (
                <div key={update.id} className="relative space-y-1.5">
                  <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-black dark:bg-white ring-4 ring-white dark:ring-black" />
                  <div className="flex items-center space-x-2 text-xs text-zinc-500">
                    <span className="font-mono">{update.date}</span>
                    <span>•</span>
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">{update.authorName}</span>
                  </div>
                  <h4 className="font-bold text-sm text-zinc-950 dark:text-zinc-50">
                    {update.title}
                  </h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed bg-zinc-50 dark:bg-zinc-900/60 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                    {update.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 4: TEAM DISCUSSION */}
        {subTab === 'discussion' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <span className="text-xs font-bold text-zinc-900 dark:text-white">
                Workspace Internal Chat
              </span>
              <span className="text-[11px] text-zinc-500">
                Encrypted demo group discussion for project members
              </span>
            </div>

            {/* Message stream */}
            <div className="space-y-3 min-h-[220px] max-h-[420px] overflow-y-auto pr-2">
              {(currentWorkspace.discussions || []).map((msg) => {
                const isMe = msg.authorId === currentUser?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start space-x-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMe && (
                      <Avatar
                        user={users.find(u => u.id === msg.authorId) || { name: msg.authorName, avatar: msg.authorAvatar }}
                        size="sm"
                      />
                    )}
                    <div
                      className={`max-w-md p-3 rounded-2xl text-xs space-y-1 ${
                        isMe
                          ? 'bg-black text-white dark:bg-white dark:text-black rounded-tr-xs'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-tl-xs border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between space-x-2">
                        <span className={`font-bold text-[10px] ${isMe ? 'text-zinc-300 dark:text-zinc-700' : 'text-zinc-600 dark:text-zinc-400'}`}>
                          {msg.authorName}
                        </span>
                        <span className={`text-[9px] ${isMe ? 'text-zinc-400 dark:text-zinc-600' : 'text-zinc-400'}`}>
                          {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                );
              })}
              {(!currentWorkspace.discussions || currentWorkspace.discussions.length === 0) && (
                <p className="text-xs text-zinc-400 text-center py-10">
                  No discussion yet. Send a message to start coordinating with your team!
                </p>
              )}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendDiscussion} className="flex items-center space-x-2 pt-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message to project collaborators..."
                className="flex-1 px-4 py-2.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center space-x-1 shrink-0"
              >
                <Send size={13} />
                <span>Send</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
