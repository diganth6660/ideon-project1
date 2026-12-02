// ==============================================================================
// IDEON — Production API Client
// Connects frontend to the persistent backend and InsForge/PostgreSQL database
// ==============================================================================

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getAuthHeader() {
  const token = localStorage.getItem('ideon_jwt_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const headers = {
    ...getAuthHeader(),
    ...options.headers
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errorMsg = data.error || data.message || `Request failed with status ${res.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Authentication & Verification
  auth: {
    register: (payload) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

    registerIntent: (payload) =>
      request('/auth/register-intent', { method: 'POST', body: JSON.stringify(payload) }),

    resendEmailOtp: (email) =>
      request('/auth/resend-email-otp', { method: 'POST', body: JSON.stringify({ email }) }),

    resendSmsOtp: (phone) =>
      request('/auth/resend-sms-otp', { method: 'POST', body: JSON.stringify({ phone }) }),

    verifyEmailOtp: (payload) =>
      request('/auth/verify-email-otp', { method: 'POST', body: JSON.stringify(payload) }),

    verifySmsOtp: (payload) =>
      request('/auth/verify-sms-otp', { method: 'POST', body: JSON.stringify(payload) }),

    completeRegistration: (payload) =>
      request('/auth/complete-registration', { method: 'POST', body: JSON.stringify(payload) }),

    login: (credentials) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),

    changePassword: (payload) =>
      request('/auth/change-password', { method: 'POST', body: JSON.stringify(payload) }),

    getMe: () =>
      request('/auth/me'),

    forgotPassword: (email) =>
      request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),

    resetPassword: (payload) =>
      request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),

    logout: () => {
      localStorage.removeItem('ideon_jwt_token');
      localStorage.removeItem('ideon_current_user_id');
    }
  },

  // Student Profiles & Users
  users: {
    getAll: () =>
      request('/users'),

    getProfile: (username) =>
      request(`/users/profile/${username}`),

    updateProfile: (data) =>
      request('/users/profile', { method: 'PUT', body: JSON.stringify(data) }),

    uploadAvatarFile: (file) => {
      const formData = new FormData();
      formData.append('avatar', file);
      return request('/users/avatar', { method: 'POST', body: formData });
    },

    uploadAvatarDataUrl: (photoDataUrl) =>
      request('/users/avatar', { method: 'POST', body: JSON.stringify({ photoDataUrl }) }),

    removeAvatar: () =>
      request('/users/avatar', { method: 'DELETE' })
  },

  // Courses
  courses: {
    getAll: () =>
      request('/courses')
  },

  // Ideas & Feed
  ideas: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/ideas${query ? `?${query}` : ''}`);
    },

    getById: (id) =>
      request(`/ideas/${id}`),

    create: (data) =>
      request('/ideas', { method: 'POST', body: JSON.stringify(data) }),

    update: (id, data) =>
      request(`/ideas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    delete: (id) =>
      request(`/ideas/${id}`, { method: 'DELETE' }),

    toggleLike: (id) =>
      request(`/ideas/${id}/like`, { method: 'POST' }),

    toggleBookmark: (id) =>
      request(`/ideas/${id}/bookmark`, { method: 'POST' }),

    addComment: (id, text) =>
      request(`/ideas/${id}/comments`, { method: 'POST', body: JSON.stringify({ text }) })
  },

  // Collaboration
  collaboration: {
    sendRequest: (ideaId, data) =>
      request(`/collaboration/${ideaId}/join-request`, { method: 'POST', body: JSON.stringify(data) }),

    decideRequest: (ideaId, requestId, decision) =>
      request(`/collaboration/${ideaId}/join-requests/${requestId}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision })
      })
  },

  // Workspaces
  workspaces: {
    getAll: () =>
      request('/workspaces'),

    getById: (id) =>
      request(`/workspaces/${id}`),

    addTask: (wsId, data) =>
      request(`/workspaces/${wsId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),

    updateTask: (wsId, taskId, status) =>
      request(`/workspaces/${wsId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

    addUpdate: (wsId, data) =>
      request(`/workspaces/${wsId}/updates`, { method: 'POST', body: JSON.stringify(data) }),

    addDiscussion: (wsId, text) =>
      request(`/workspaces/${wsId}/discussions`, { method: 'POST', body: JSON.stringify({ text }) })
  },

  // Messages
  messages: {
    getConversations: () =>
      request('/messages/conversations'),

    sendMessage: (receiverId, text) =>
      request('/messages/send', { method: 'POST', body: JSON.stringify({ receiverId, text }) }),

    markRead: (convId) =>
      request(`/messages/conversations/${convId}/read`, { method: 'PATCH' })
  },

  // Notifications
  notifications: {
    getAll: () =>
      request('/notifications'),

    markRead: (id) =>
      request(`/notifications/${id}/read`, { method: 'PATCH' }),

    markAllRead: () =>
      request('/notifications/mark-all-read', { method: 'POST' })
  },

  // Safety & Moderation
  safety: {
    report: (data) =>
      request('/safety/report', { method: 'POST', body: JSON.stringify(data) }),

    block: (userIdToBlock) =>
      request('/safety/block', { method: 'POST', body: JSON.stringify({ userIdToBlock }) }),

    unblock: (userIdToUnblock) =>
      request('/safety/unblock', { method: 'POST', body: JSON.stringify({ userIdToUnblock }) }),

    getBlocked: () =>
      request('/safety/blocked')
  },

  // Admin Dashboard
  admin: {
    getMetrics: () =>
      request('/admin/metrics'),

    getReports: (status) =>
      request(`/admin/reports${status ? `?status=${status}` : ''}`),

    resolveReport: (id, action) =>
      request(`/admin/reports/${id}/resolve`, { method: 'POST', body: JSON.stringify({ action }) }),

    suspendUser: (id, reason) =>
      request(`/admin/users/${id}/suspend`, { method: 'POST', body: JSON.stringify({ reason }) }),

    restoreUser: (id) =>
      request(`/admin/users/${id}/restore`, { method: 'POST' }),

    getModerationActions: () =>
      request('/admin/moderation-actions')
  }
};

export default api;
