import Axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

const getAccessToken = () => localStorage.getItem('token');
const getRefreshToken = () => localStorage.getItem('refreshToken');

const setTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('token', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

export const axios = Axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // Set a reasonable timeout to prevent hanging requests
});

axios.interceptors.request.use(
  (config) => {
    const rawToken = getAccessToken();
    if (rawToken) {
      try {
        const token = JSON.parse(rawToken);
        if (token) {
          config.headers.Authorization = `Bearer ${token.token}`;
        }
      } catch (e) {
        console.error('Error parsing token:', e);
      }
    }
    return config;
  },
  (error) => {
    // Handle request errors (e.g., malformed config)
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => response.data, // Simplify response structure
  async (error) => {
    const status = error?.response?.status;
    const errorCode = error?.response?.data?.code;

    // Handle specific error cases
    if (status === 401 && errorCode === 'not-authenticated') {
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          const { data } = await Axios.post(`${BASE_URL}/admin/auth/refresh-token`, {
            token: refreshToken,
          });

          // Store new tokens and retry the original request
          setTokens(data.accessToken, data.refreshToken);

          // Clone the original request with the new token
          const originalRequest = error.config;
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return axios(originalRequest); // Retry the request
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          clearAuthAndRedirect();
          return Promise.reject(refreshError);
        }
      } else {
        console.error('No refresh token available.');
        clearAuthAndRedirect();
      }
    }

    // Handle other status codes (e.g., 403, 500)
    if (status === 403) {
      console.error('Access denied. Ensure you have the right permissions.');
    } else if (status >= 500) {
      console.error('Server error. Please try again later.');
    }

    return Promise.reject(error?.response?.data || error);
  }
);

function clearAuthAndRedirect() {
  localStorage.clear();
//   window.location.href = '/login';
}
