import API from './api';

export const authService = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout'),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

export const ideaService = {
  getAll: (params) => API.get('/ideas', { params }),
  getOne: (id) => API.get(`/ideas/${id}`),
  getMine: (params) => API.get('/ideas/my', { params }),
  create: (data) => API.post('/ideas', data),
  update: (id, data) => API.put(`/ideas/${id}`, data),
  delete: (id) => API.delete(`/ideas/${id}`),
  vote: (id, vote) => API.post(`/ideas/${id}/vote`, { vote }),
  bookmark: (id) => API.post(`/ideas/${id}/bookmark`),
  addMilestone: (id, data) => API.post(`/ideas/${id}/milestones`, data),
  toggleMilestone: (id, milestoneId) => API.put(`/ideas/${id}/milestones/${milestoneId}/toggle`),
};

export const feedbackService = {
  getForIdea: (ideaId, params) => API.get(`/feedback/${ideaId}`, { params }),
  create: (ideaId, data) => API.post(`/feedback/${ideaId}`, data),
  rateHelpfulness: (feedbackId, helpfulness) => API.put(`/feedback/${feedbackId}/helpfulness`, { helpfulness }),
};

export const commentService = {
  getForIdea: (ideaId, params) => API.get(`/comments/${ideaId}`, { params }),
  create: (ideaId, data) => API.post(`/comments/${ideaId}`, data),
  update: (commentId, body) => API.put(`/comments/${commentId}`, { body }),
  delete: (commentId) => API.delete(`/comments/${commentId}`),
  vote: (commentId, vote) => API.post(`/comments/${commentId}/vote`, { vote }),
};

export const collaborationService = {
  getForIdea: (ideaId) => API.get(`/collaborations/idea/${ideaId}`),
  getMyInvitations: () => API.get('/collaborations/my-invitations'),
  invite: (ideaId, data) => API.post(`/collaborations/idea/${ideaId}/invite`, data),
  respond: (collabId, action) => API.put(`/collaborations/${collabId}/respond`, { action }),
  remove: (collabId) => API.delete(`/collaborations/${collabId}`),
};

export const investmentService = {
  browseOpportunities: (params) => API.get('/investments/opportunities', { params }),
  getMyInvestments: () => API.get('/investments/my-investments'),
  getForIdea: (ideaId) => API.get(`/investments/idea/${ideaId}`),
  expressInterest: (ideaId, data) => API.post(`/investments/idea/${ideaId}`, data),
  respond: (interestId, data) => API.put(`/investments/${interestId}/respond`, data),
};

export const messageService = {
  getInbox: (params) => API.get('/messages/inbox', { params }),
  getSent: (params) => API.get('/messages/sent', { params }),
  getThread: (userId) => API.get(`/messages/thread/${userId}`),
  send: (data) => API.post('/messages', data),
  markRead: (messageId) => API.put(`/messages/${messageId}/read`),
  getUnreadCount: () => API.get('/messages/unread-count'),
};

export const notificationService = {
  getAll: (params) => API.get('/notifications', { params }),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all'),
  getUnreadCount: () => API.get('/notifications/unread-count'),
  delete: (id) => API.delete(`/notifications/${id}`),
};

export const adminService = {
  getDashboard: () => API.get('/admin/dashboard'),
  getUsers: (params) => API.get('/admin/users', { params }),
  toggleUserActive: (userId) => API.put(`/admin/users/${userId}/toggle-active`),
  changeUserRole: (userId, role) => API.put(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId) => API.delete(`/admin/users/${userId}`),
  moderateIdea: (ideaId, status) => API.put(`/admin/ideas/${ideaId}/moderate`, { status }),
  getGrowthAnalytics: (days) => API.get('/admin/analytics/growth', { params: { days } }),
};
