import { useSessionStore } from '@/store/sessionStore';
import Axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

// Helper functions for token management
const getAccessToken = () => {
  const token = localStorage.getItem('token');
  return token ? JSON.parse(token) : null;
};

const getRefreshToken = () => localStorage.getItem('refreshToken');

const setTokens = (token: string, refreshToken: string) => {
  localStorage.setItem('token', JSON.stringify({ token }));
  localStorage.setItem('refreshToken', refreshToken);
};

const clearAuth = () => {
  localStorage.clear();
  useSessionStore.getState().setExpired(true);
};

export const axios = Axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request interceptor
axios.interceptors.request.use(
  (config) => {
    const tokenData = getAccessToken();
    if (tokenData?.token) {
      config.headers.Authorization = `Bearer ${tokenData.token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axios.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    const errorCode = error?.response?.data?.code;

    // Handle token expiration
    if (status === 401 && errorCode === 'not-authenticated') {
      // Prevent infinite retry loops
      if (originalRequest._retry) {
        clearAuth();
        return Promise.reject(error);
      }

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearAuth();
        return Promise.reject(error);
      }

      try {
        originalRequest._retry = true;
        const { data } = await Axios.post(`${BASE_URL}/hub/auth/refresh-token`, {
          token: refreshToken,
        });

        if (!data?.token || !data?.refresh_token) {
          throw new Error('Invalid token response');
        }

        setTokens(data.token, data.refresh_token);
        originalRequest.headers.Authorization = `Bearer ${data.token}`;
        return axios(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        clearAuth();
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    switch (status) {
      case 403:
        console.error('Access denied. Ensure you have the right permissions.');
        break;
      case 500:
        console.error('Server error. Please try again later.');
        break;
      default:
        console.error('Request failed:', error.message);
    }

    return Promise.reject(error?.response?.data || error);
  }
);