import Axios from 'axios';

const getAccessToken = () => localStorage.getItem('accessToken');
const getRefreshToken = () => localStorage.getItem('refreshToken');
const setTokens = (accessToken: string, refreshToken: string) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
};

export const axios = Axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
});

axios.interceptors.request.use((config: any) => {
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});


axios.interceptors.response.use(
    (response: any) => response.data, 
    async (error: any) => {
        if (error.response?.status === 401 && error.response?.data?.error === 'TOKEN_EXPIRED') {
           
            const refreshToken = getRefreshToken();

            if (refreshToken) {
                try {
                    const response = await Axios.post(
                        `${import.meta.env.VITE_BACKEND_URL}/auth/token/refresh`,
                        { token: refreshToken }
                    );

                 
                    setTokens(response.data.accessToken, response.data.refreshToken);

             
                    error.config.headers.Authorization = `Bearer ${response.data.accessToken}`;
                    return axios(error.config);
                } catch (refreshError) {
                 
                    console.error('Refresh token expired or invalid. Redirecting to login...');
                    localStorage.clear();
                    window.location.href = '/login'; // Redirect to login page
                }
            } else {
                console.error('No refresh token available. Redirecting to login...');
                window.location.href = '/login'; // Redirect to login page
            }
        }

        return Promise.reject(error.response?.data || error);
    }
);
