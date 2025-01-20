import Axios from 'axios';

const getAccessToken = () => localStorage.getItem('token');
// const getRefreshToken = () => localStorage.getItem('refreshToken');
const setTokens = (accessToken: string, refreshToken: string) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
};
export const axios = Axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
});

axios.interceptors.request.use((config: any) => {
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
  });


axios.interceptors.response.use(
    (response: any) => response.data, 
    async (error: any) => {
        console.log('AXIOS ERROR: ', error, error?.status, error?.response?.data?.code);
        if (error?.status === 401 && error.response?.data?.code === 'not-authenticated') {
            // return window.location.href = '/login';
            return localStorage.clear();
            console.log('refreshToken: ', getAccessToken());
           const rawToken = getAccessToken();
           let refreshToken;
           if(rawToken){
            refreshToken = JSON.parse(getAccessToken()??"");
           }
            if (refreshToken && rawToken) {
                try {
                    const response = await Axios.post(
                        `${import.meta.env.VITE_BACKEND_URL}/admin/auth/refresh-token`,
                        { token: refreshToken.refresh_token }
                    );
                    console.log('REFRESH: ', response)
                 
                    setTokens(response.data.accessToken, response.data.refreshToken);

             
                    error.config.headers.Authorization = `Bearer ${response.data.accessToken}`;
                    return axios(error.config);
                } catch (refreshError) {
                    
                    console.error('Refresh token expired or invalid. Redirecting to login...', refreshError);
                    localStorage.clear();
                    // window.location.href = '/login'; // Redirect to login page
                }
            } else {
                console.error('No refresh token available. Redirecting to login...');
                
                localStorage.clear();
                // window.location.href = '/login'; 
            }
        }

        return Promise.reject(error.response?.data || error);
    }
);
