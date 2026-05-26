import axios from 'axios';

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const fallbackApiBaseUrl = 'http://127.0.0.1:5000/api';

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const raw = window.localStorage.getItem('agentflow-auth');
    const token = raw ? JSON.parse(raw)?.state?.token : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.request &&
      !error.response &&
      originalRequest &&
      !originalRequest.__retriedLocalhost &&
      apiBaseUrl.includes('localhost')
    ) {
      originalRequest.__retriedLocalhost = true;
      originalRequest.baseURL = fallbackApiBaseUrl;
      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);

export default api;
