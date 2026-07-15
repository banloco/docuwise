import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to every request
apiClient.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, try to refresh the token once
apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_BASE}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          localStorage.setItem("access_token", data.access_token);
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
          return apiClient(originalRequest);
        } catch {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          window.location.href = "/auth/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (body: { email: string; password: string; full_name: string; referral_code?: string }) =>
    apiClient.post("/auth/register", body),
  login: (body: { email: string; password: string }) =>
    apiClient.post("/auth/login", body),
  refresh: (refresh_token: string) =>
    apiClient.post("/auth/refresh", { refresh_token }),
  me: () => apiClient.get("/auth/me"),
};

// ─── Documents ───────────────────────────────────────────────────────────────
export const documentsApi = {
  list: (params?: { folder_id?: string; skip?: number; limit?: number }) =>
    apiClient.get("/documents/", { params }),
  get: (id: string) => apiClient.get(`/documents/${id}`),
  upload: (formData: FormData) =>
    apiClient.post("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: string) => apiClient.delete(`/documents/${id}`),
  analyze: (id: string, analysis_type: string) =>
    apiClient.post(`/documents/${id}/analyze`, null, { params: { analysis_type } }),
};

// ─── Chat ────────────────────────────────────────────────────────────────────
export const chatApi = {
  createSession: (document_id: string) =>
    apiClient.post(`/chat/sessions/${document_id}`),
  sendMessage: (session_id: string, question: string) =>
    apiClient.post(`/chat/sessions/${session_id}/messages`, { question }),
  getMessages: (session_id: string) =>
    apiClient.get(`/chat/sessions/${session_id}/messages`),
};

// ─── Credits ─────────────────────────────────────────────────────────────────
export const creditsApi = {
  balance: () => apiClient.get("/credits/balance"),
  transactions: (params?: { skip?: number; limit?: number }) =>
    apiClient.get("/credits/transactions", { params }),
  /** Admin only — adds credits to `userId` directly */
  purchaseAsAdmin: (pack: string, userId: string) =>
    apiClient.post("/credits/purchase", { pack }, { params: { target_user_id: userId } }),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  stats: () => apiClient.get("/admin/stats"),
  listUsers: (params?: { skip?: number; limit?: number }) =>
    apiClient.get("/admin/users", { params }),
  toggleUserActive: (userId: string) =>
    apiClient.patch(`/admin/users/${userId}/toggle-active`),
};
