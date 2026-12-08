import api from "./axios";

// ─── Auth ───────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  forgotPassword: (data: { email: string }) =>
    api.post("/auth/forget-password", data),
  verifyResetOtp: (data: { email: string; otp: string }) =>
    api.post("/auth/verify-reset-otp", data),
  resetPassword: (data: {
    email: string;
    otp: string;
    password: string;
    confirmPassword: string;
  }) => api.post("/auth/reset-password", data),
  refreshToken: (data: { refreshToken: string }) =>
    api.post("/auth/refresh-token", data),
  logout: () => api.post("/auth/logout"),
  addSalesPartner: (data: object) => api.post("/auth/add-sales-partner", data),
};

// ─── User ────────────────────────────────────────────────────────────────────
export const userApi = {
  getProfile: () => api.get("/user/profile"),
  updateProfile: (data: FormData) =>
    api.put("/user/profile", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => api.put("/user/change-password", data),
};

// ─── Admin ───────────────────────────────────────────────────────────────────

// ─── Partners ─────────────────────────────────────────────────────────────────

// ─── Customers ────────────────────────────────────────────────────────────────

// ─── Leads ────────────────────────────────────────────────────────────────────

// ─── Territories ──────────────────────────────────────────────────────────────

// ─── Analytics ────────────────────────────────────────────────────────────────

// ─── Workflows ────────────────────────────────────────────────────────────────

// ─── Approvals ────────────────────────────────────────────────────────────────

// ─── Activity ─────────────────────────────────────────────────────────────────

// ─── Support ──────────────────────────────────────────────────────────────────

// ─── Inbox ────────────────────────────────────────────────────────────────────
export const inboxApi = {
  getChats: (params?: object) => api.get("/novya/inbox", { params }),
  getChatById: (id: string) => api.get(`/novya/inbox/${id}`),
  search: (q: string) => api.get("/novya/inbox/search", { params: { q } }),
  createGroup: (data: object) => api.post("/novya/inbox/group", data),
  markRead: (id: string) => api.patch(`/novya/inbox/${id}/read`),
  sendMessage: (data: FormData | { recipientId: string; content?: string }) =>
    data instanceof FormData
      ? api.post("/novya/inbox", data, { headers: { "Content-Type": "multipart/form-data" } })
      : api.post("/novya/inbox", data),
  deleteMessage: (conversationId: string, messageId: string) =>
    api.delete(`/novya/inbox/${conversationId}/messages/${messageId}`),
  editMessage: (conversationId: string, messageId: string, data: { content: string }) =>
    api.patch(`/novya/inbox/${conversationId}/messages/${messageId}`, data),
  deleteChat: (id: string) => api.delete(`/novya/inbox/${id}`),
  getRecipients: (params?: { q?: string }) =>
    api.get("/novya/inbox/recipients", { params }),
};

export const mailApi = {
  action: (id: string, data: FormData) => api.post(`/mail/${id}/action`, data),
  getAll: (params?: object) => api.get("/mail", { params }),
  getById: (id: string) => api.get(`/mail/${id}`),
  create: (data: FormData) =>
    api.post("/mail", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: string, data: FormData) =>
    api.put(`/mail/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  toggleStar: (id: string) => api.put(`/mail/${id}/star`),
  remove: (id: string) => api.delete(`/mail/${id}`),
};

// ─── Services ─────────────────────────────────────────────────────────────────

// ─── Calendar ─────────────────────────────────────────────────────────────────

// ─── Appointments ────────────────────────────────────────────────────────────

// ─── Employees (read-only for admin) ─────────────────────────────────────────

// ─── Kora Assistant ──────────────────────────────────────────────────────────

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationsApi = {
  getAll: (params?: object) => api.get("/notification", { params }),
  getUnreadCount: () => api.get("/notification/unread-count"),
  markRead: (id: string) => api.put(`/notification/${id}/read`),
  markAllRead: () => api.put("/notification/read-all"),
};

// ─── Earnings ─────────────────────────────────────────────────────────────────

// ─── Subscription plans (admin CRUD) ────────────────────────────────────────────
