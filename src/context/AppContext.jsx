import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../lib/api';
import { AIET_COURSES } from '../data/seedData';

const AppContext = createContext();

const STORAGE_KEYS = {
  THEME: 'ideon_theme',
  TOKEN: 'ideon_jwt_token'
};

const TAB_TO_PATH = {
  home: '/home',
  feed: '/home',
  explore: '/explore',
  courses: '/courses',
  create: '/create',
  collaboration: '/collaboration',
  workspace: '/collaboration',
  messages: '/messages',
  notifications: '/notifications',
  profile: '/profile',
  bookmarks: '/bookmarks',
  settings: '/settings',
  admin: '/admin'
};

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Theme state: 'light' or 'dark'
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Layout view mode: 'feed' (classic Twitter 3-column) or 'deck' (TweetDeck multi-column)
  const [viewMode, setViewMode] = useState(() => {
    const saved = localStorage.getItem('ideon_view_mode');
    return saved === 'deck' ? 'deck' : 'feed';
  });

  const toggleViewMode = useCallback(() => {
    setViewMode(prev => {
      const next = prev === 'deck' ? 'feed' : 'deck';
      localStorage.setItem('ideon_view_mode', next);
      return next;
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Core Application State (backed by InsForge PostgreSQL via API)
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState(AIET_COURSES);
  const [ideas, setIdeas] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [blockedUserIds, setBlockedUserIds] = useState([]);

  // Filters & Search
  const [selectedCourseFilter, setSelectedCourseFilter] = useState(null);
  const [selectedTagFilter, setSelectedTagFilter] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedFilterMode, setFeedFilterMode] = useState('all');

  // Modals & Sub-views
  const [showCreateIdeaModal, setShowCreateIdeaModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [activeProfileUserId, setActiveProfileUserId] = useState(null);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [joinRequestModalIdea, setJoinRequestModalIdea] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  // Derive activeTab from current URL path
  const activeTab = useMemo(() => {
    const path = location.pathname.toLowerCase();
    if (path.startsWith('/explore')) return 'explore';
    if (path.startsWith('/courses')) return 'courses';
    if (path.startsWith('/create')) return 'create';
    if (path.startsWith('/collaboration') || path.startsWith('/projects')) return 'collaboration';
    if (path.startsWith('/messages')) return 'messages';
    if (path.startsWith('/notifications')) return 'notifications';
    if (path.startsWith('/bookmarks')) return 'bookmarks';
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/settings')) return 'settings';
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/ideas')) return 'ideas';
    return 'home';
  }, [location.pathname]);

  const setActiveTab = useCallback((tab) => {
    const target = TAB_TO_PATH[tab] || '/home';
    navigate(target);
  }, [navigate]);

  // Compute real trending tags from ideas in the database
  const trendingTags = useMemo(() => {
    const counts = new Map();
    for (const idea of ideas) {
      for (const rawTag of idea.tags || []) {
        const clean = rawTag.replace(/^#/, '').trim();
        if (!clean) continue;
        counts.set(clean, (counts.get(clean) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag, count]) => ({ tag: `#${tag}`, count }));
  }, [ideas]);

  // Fetch all data from backend API
  const refreshAllData = useCallback(async () => {
    setDataLoading(true);
    try {
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      let authedUser = null;

      if (token) {
        try {
          const meRes = await api.auth.getMe();
          if (meRes.user) {
            authedUser = meRes.user;
            setCurrentUser(meRes.user);
          }
        } catch (e) {
          localStorage.removeItem(STORAGE_KEYS.TOKEN);
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);

      const [ideasRes, usersRes, coursesRes, wsRes, notifsRes, convsRes, blockedRes] = await Promise.all([
        api.ideas.getAll().catch(() => ({ ideas: [] })),
        api.users.getAll().catch(() => ({ users: [] })),
        api.courses.getAll().catch(() => ({ courses: AIET_COURSES })),
        authedUser ? api.workspaces.getAll().catch(() => ({ workspaces: [] })) : Promise.resolve({ workspaces: [] }),
        authedUser ? api.notifications.getAll().catch(() => ({ notifications: [] })) : Promise.resolve({ notifications: [] }),
        authedUser ? api.messages.getConversations().catch(() => ({ conversations: [] })) : Promise.resolve({ conversations: [] }),
        authedUser ? api.safety.getBlocked().catch(() => ({ blockedIds: [] })) : Promise.resolve({ blockedIds: [] })
      ]);

      if (ideasRes?.ideas) setIdeas(ideasRes.ideas);
      if (usersRes?.users) setUsers(usersRes.users);
      if (coursesRes?.courses) setCourses(coursesRes.courses);
      if (wsRes?.workspaces) setWorkspaces(wsRes.workspaces);
      if (notifsRes?.notifications) setNotifications(notifsRes.notifications);
      if (convsRes?.conversations) setConversations(convsRes.conversations);
      if (blockedRes?.blockedIds) setBlockedUserIds(blockedRes.blockedIds);
    } catch (err) {
      console.error('Error refreshing backend data:', err);
    } finally {
      setAuthLoading(false);
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Poll notifications & messages every 20s when authenticated
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(async () => {
      try {
        const [notifsRes, convsRes] = await Promise.all([
          api.notifications.getAll().catch(() => null),
          api.messages.getConversations().catch(() => null)
        ]);
        if (notifsRes?.notifications) setNotifications(notifsRes.notifications);
        if (convsRes?.conversations) setConversations(convsRes.conversations);
      } catch {
        // ignore background poll error
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const logout = useCallback(() => {
    api.auth.logout();
    setCurrentUser(null);
    setWorkspaces([]);
    setConversations([]);
    setNotifications([]);
    setBlockedUserIds([]);
    showToast('Signed out successfully.');
    navigate('/home');
  }, [navigate, showToast]);

  const requireLogin = useCallback((actionLabel = 'perform this action') => {
    if (!currentUser) {
      showToast(`Please sign in to ${actionLabel}.`);
      setShowAuthModal(true);
      return false;
    }
    return true;
  }, [currentUser, showToast]);

  // Idea Actions
  const toggleLikeIdea = async (ideaId) => {
    if (!requireLogin('like ideas')) return;
    setIdeas(prev => prev.map(idea => {
      if (idea.id === ideaId) {
        const liked = !idea.likedByMe;
        return {
          ...idea,
          likedByMe: liked,
          likesCount: liked ? (idea.likesCount || 0) + 1 : Math.max(0, (idea.likesCount || 1) - 1)
        };
      }
      return idea;
    }));

    try {
      const res = await api.ideas.toggleLike(ideaId);
      setIdeas(prev => prev.map(idea => (
        idea.id === ideaId ? { ...idea, likedByMe: res.liked, likesCount: res.likesCount } : idea
      )));
    } catch (err) {
      showToast(err.message || 'Failed to update like.');
      refreshAllData();
    }
  };

  const toggleBookmarkIdea = async (ideaId) => {
    if (!requireLogin('bookmark ideas')) return;
    setIdeas(prev => prev.map(idea => {
      if (idea.id === ideaId) {
        const bookmarked = !idea.bookmarkedByMe;
        return {
          ...idea,
          bookmarkedByMe: bookmarked,
          bookmarksCount: bookmarked ? (idea.bookmarksCount || 0) + 1 : Math.max(0, (idea.bookmarksCount || 1) - 1)
        };
      }
      return idea;
    }));

    try {
      const res = await api.ideas.toggleBookmark(ideaId);
      setIdeas(prev => prev.map(idea => (
        idea.id === ideaId ? { ...idea, bookmarkedByMe: res.bookmarked, bookmarksCount: res.bookmarksCount } : idea
      )));
    } catch (err) {
      showToast(err.message || 'Failed to update bookmark.');
      refreshAllData();
    }
  };

  const addCommentToIdea = async (ideaId, commentText) => {
    if (!requireLogin('comment on ideas')) return;
    if (!commentText.trim()) return;
    try {
      const res = await api.ideas.addComment(ideaId, commentText.trim());
      setIdeas(prev => prev.map(idea => (
        idea.id === ideaId ? { ...idea, comments: [...(idea.comments || []), res.comment] } : idea
      )));
      showToast('Comment published!');
    } catch (err) {
      showToast(err.message || 'Failed to publish comment.');
    }
  };

  const createIdea = async (payload) => {
    if (!requireLogin('publish an idea')) return null;
    try {
      const res = await api.ideas.create(payload);
      setIdeas(prev => [res.idea, ...prev]);
      if (res.workspace) {
        setWorkspaces(prev => [res.workspace, ...prev]);
      }
      showToast('Your idea was published to the AIET campus feed!');
      setShowCreateIdeaModal(false);
      navigate(`/ideas/${res.idea.id}`);
      return res.idea;
    } catch (err) {
      showToast(err.message || 'Failed to publish idea.');
      throw err;
    }
  };

  const updateIdea = async (ideaId, payload) => {
    if (!requireLogin('edit an idea')) return null;
    try {
      const res = await api.ideas.update(ideaId, payload);
      setIdeas(prev => prev.map(i => (i.id === ideaId ? res.idea : i)));
      showToast('Idea updated successfully!');
      return res.idea;
    } catch (err) {
      showToast(err.message || 'Failed to update idea.');
      throw err;
    }
  };

  const deleteIdea = async (ideaId) => {
    if (!requireLogin('delete an idea')) return;
    try {
      await api.ideas.delete(ideaId);
      setIdeas(prev => prev.filter(i => i.id !== ideaId));
      showToast('Idea deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete idea.');
    }
  };

  // Collaboration join requests
  const sendJoinRequest = async (ideaId, { role, message }) => {
    if (!requireLogin('send a collaboration request')) return;
    try {
      const res = await api.collaboration.sendRequest(ideaId, { role, message });
      setIdeas(prev => prev.map(item => (
        item.id === ideaId
          ? { ...item, joinRequests: [...(item.joinRequests || []), res.request] }
          : item
      )));
      showToast('Collaboration request sent to project author!');
      setJoinRequestModalIdea(null);
    } catch (err) {
      showToast(err.message || 'Failed to send collaboration request.');
    }
  };

  const handleJoinRequestDecision = async (ideaId, requestId, decision) => {
    try {
      await api.collaboration.decideRequest(ideaId, requestId, decision);
      setIdeas(prev => prev.map(item => (
        item.id === ideaId
          ? {
              ...item,
              joinRequests: (item.joinRequests || []).map(req =>
                req.id === requestId ? { ...req, status: decision } : req
              )
            }
          : item
      )));
      showToast(decision === 'accepted' ? 'Accepted collaborator into project!' : 'Join request declined.');
      refreshAllData();
    } catch (err) {
      showToast(err.message || 'Failed to update request.');
    }
  };

  // Workspace actions
  const addWorkspaceTask = async (workspaceId, taskTitle, priority = 'medium', assigneeId = currentUser?.id) => {
    if (!taskTitle.trim()) return;
    try {
      const res = await api.workspaces.addTask(workspaceId, { title: taskTitle.trim(), priority, assigneeId });
      setWorkspaces(prev => prev.map(ws => (
        ws.id === workspaceId ? { ...ws, tasks: [...(ws.tasks || []), res.task] } : ws
      )));
      showToast('Task added to workspace board!');
    } catch (err) {
      showToast(err.message || 'Failed to add task.');
    }
  };

  const updateTaskStatus = async (workspaceId, taskId, newStatus) => {
    setWorkspaces(prev => prev.map(ws => (
      ws.id === workspaceId
        ? { ...ws, tasks: (ws.tasks || []).map(t => (t.id === taskId ? { ...t, status: newStatus } : t)) }
        : ws
    )));
    try {
      await api.workspaces.updateTask(workspaceId, taskId, newStatus);
    } catch (err) {
      showToast(err.message || 'Failed to update task.');
      refreshAllData();
    }
  };

  const addWorkspaceUpdate = async (workspaceId, { title, content }) => {
    if (!title.trim() || !content.trim()) return;
    try {
      const res = await api.workspaces.addUpdate(workspaceId, { title: title.trim(), content: content.trim() });
      setWorkspaces(prev => prev.map(ws => (
        ws.id === workspaceId ? { ...ws, updates: [res.update, ...(ws.updates || [])] } : ws
      )));
      showToast('Progress milestone logged!');
    } catch (err) {
      showToast(err.message || 'Failed to log progress.');
    }
  };

  const addWorkspaceDiscussion = async (workspaceId, text) => {
    if (!text.trim()) return;
    try {
      const res = await api.workspaces.addDiscussion(workspaceId, text.trim());
      setWorkspaces(prev => prev.map(ws => (
        ws.id === workspaceId ? { ...ws, discussions: [...(ws.discussions || []), res.discussion] } : ws
      )));
    } catch (err) {
      showToast(err.message || 'Failed to post message.');
    }
  };

  // Direct Messages
  const sendMessage = async (recipientId, text) => {
    if (!requireLogin('send messages')) return;
    if (!text.trim()) return;
    try {
      const res = await api.messages.sendMessage(recipientId, text.trim());
      const convs = await api.messages.getConversations();
      if (convs.conversations) {
        setConversations(convs.conversations);
        const createdConv = convs.conversations.find(c => c.participantId === recipientId);
        if (createdConv) setActiveConversationId(createdConv.id);
      }
      return res.data;
    } catch (err) {
      showToast(err.message || 'Failed to deliver message.');
      throw err;
    }
  };

  const startConversationWith = (studentId) => {
    if (!requireLogin('send private messages')) return;
    const existing = conversations.find(c => c.participantId === studentId);
    if (existing) {
      setActiveConversationId(existing.id);
    } else {
      const other = users.find(u => u.id === studentId);
      if (other) {
        const tempConv = {
          id: `conv-temp-${studentId}`,
          participantId: other.id,
          participantName: other.name,
          participantUsername: other.username,
          participantCourse: other.course,
          participantAvatar: other.avatar,
          participantAvatarUrl: other.avatarUrl,
          unreadCount: 0,
          messages: []
        };
        setConversations(prev => [tempConv, ...prev]);
        setActiveConversationId(tempConv.id);
      }
    }
    navigate('/messages');
  };

  // Notifications
  const markNotificationAsRead = async (id) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
    try {
      await api.notifications.markRead(id);
    } catch (e) {
      console.error(e);
    }
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      await api.notifications.markAllRead();
      showToast('All notifications marked as read.');
    } catch (e) {
      console.error(e);
    }
  };

  // Profile Management
  const updateProfile = async (updatedFields) => {
    try {
      const res = await api.users.updateProfile(updatedFields);
      setCurrentUser(res.user);
      setUsers(prev => prev.map(u => (u.id === res.user.id ? res.user : u)));
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.');
    }
  };

  const updateProfilePhoto = async (photoDataUrlOrFile) => {
    try {
      const res = typeof photoDataUrlOrFile === 'string'
        ? await api.users.uploadAvatarDataUrl(photoDataUrlOrFile)
        : await api.users.uploadAvatarFile(photoDataUrlOrFile);
      setCurrentUser(res.user);
      setUsers(prev => prev.map(u => (u.id === res.user.id ? res.user : u)));
      showToast('Profile photo updated successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to update profile photo.');
    }
  };

  const removeProfilePhoto = async () => {
    try {
      const res = await api.users.removeAvatar();
      setCurrentUser(res.user);
      setUsers(prev => prev.map(u => (u.id === res.user.id ? res.user : u)));
      showToast('Profile photo removed.');
    } catch (err) {
      showToast(err.message || 'Failed to remove profile photo.');
    }
  };

  // Safety & Moderation
  const openReportModal = (type, id, userId = null) => {
    if (!requireLogin('submit a report')) return;
    setReportTarget({ type, id, userId });
    setShowReportModal(true);
  };

  const submitReport = async ({ targetType, targetId, category, description }) => {
    try {
      const res = await api.safety.report({ targetType, targetId, category, description });
      showToast(res.message || 'Report submitted for review.');
      return res;
    } catch (err) {
      showToast(err.message || 'Failed to submit report.');
      throw err;
    }
  };

  const blockUser = async (userIdToBlock) => {
    if (!requireLogin('block users')) return;
    try {
      const res = await api.safety.block(userIdToBlock);
      setBlockedUserIds(prev => [...prev, userIdToBlock]);
      showToast(res.message || 'User blocked.');
      refreshAllData();
    } catch (err) {
      showToast(err.message || 'Failed to block user.');
    }
  };

  const unblockUser = async (userIdToUnblock) => {
    try {
      const res = await api.safety.unblock(userIdToUnblock);
      setBlockedUserIds(prev => prev.filter(id => id !== userIdToUnblock));
      showToast(res.message || 'User unblocked.');
      refreshAllData();
    } catch (err) {
      showToast(err.message || 'Failed to unblock user.');
    }
  };

  const getUserById = (id) => users.find(u => u.id === id) || null;

  const navigateToProfile = (studentIdOrUsername) => {
    if (!studentIdOrUsername) {
      navigate('/profile');
      return;
    }
    const found = users.find(u => u.id === studentIdOrUsername || u.username === studentIdOrUsername);
    if (found) {
      setActiveProfileUserId(found.id);
      navigate(`/profile/${found.username}`);
    } else {
      navigate(`/profile/${studentIdOrUsername}`);
    }
  };

  const navigateToWorkspace = (wsId) => {
    setActiveWorkspaceId(wsId);
    navigate(wsId ? `/projects/${wsId}` : '/collaboration');
  };

  const navigateToIdea = (ideaId) => {
    navigate(`/ideas/${ideaId}`);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        viewMode,
        setViewMode,
        toggleViewMode,
        currentUser,
        setCurrentUser,
        currentUserId: currentUser?.id || null,
        authLoading,
        dataLoading,
        logout,
        requireLogin,
        users,
        updateProfile,
        updateProfilePhoto,
        removeProfilePhoto,
        getUserById,
        ideas,
        createIdea,
        updateIdea,
        deleteIdea,
        workspaces,
        conversations,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        courses,
        trendingTags,
        activeTab,
        setActiveTab,
        selectedCourseFilter,
        setSelectedCourseFilter,
        selectedTagFilter,
        setSelectedTagFilter,
        searchQuery,
        setSearchQuery,
        feedFilterMode,
        setFeedFilterMode,
        showCreateIdeaModal,
        setShowCreateIdeaModal,
        showAuthModal,
        setShowAuthModal,
        showOnboardingModal,
        setShowOnboardingModal,
        showReportModal,
        setShowReportModal,
        reportTarget,
        openReportModal,
        submitReport,
        blockUser,
        unblockUser,
        blockedUserIds,
        activeProfileUserId,
        setActiveProfileUserId,
        activeWorkspaceId,
        setActiveWorkspaceId,
        activeConversationId,
        setActiveConversationId,
        joinRequestModalIdea,
        setJoinRequestModalIdea,
        toastMessage,
        showToast,
        toggleLikeIdea,
        toggleBookmarkIdea,
        addCommentToIdea,
        sendJoinRequest,
        handleJoinRequestDecision,
        addWorkspaceTask,
        updateTaskStatus,
        addWorkspaceUpdate,
        addWorkspaceDiscussion,
        sendMessage,
        startConversationWith,
        navigateToProfile,
        navigateToWorkspace,
        navigateToIdea,
        refreshAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
