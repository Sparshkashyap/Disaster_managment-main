import axios from 'axios';

export const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

let refreshPromise: Promise<unknown> | null = null;

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('dc_auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const url = typeof original?.url === 'string' ? original.url : '';
    const isAuthCredentialRequest = /\/auth\/(login|register|forgot-password|reset-password|refresh)$/.test(url);

    if (!isAuthCredentialRequest && error?.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        refreshPromise ??= apiClient.post('/auth/refresh');
        const response = await refreshPromise;
        refreshPromise = null;
        const envelope = (response as { data: { data?: { accessToken?: string; user?: unknown } } }).data;
        if (envelope?.data?.accessToken) localStorage.setItem('dc_auth_token', envelope.data.accessToken);
        if (envelope?.data?.user) localStorage.setItem('dc_session_user', JSON.stringify(envelope.data.user));
        return apiClient(original);
      } catch {
        refreshPromise = null;
        localStorage.removeItem('dc_auth_token');
        localStorage.removeItem('dc_session_user');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.assign('/login');
        }
      }
    }
    const message = error?.response?.data?.message || error?.message || 'An unexpected error occurred. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') === 'true';
