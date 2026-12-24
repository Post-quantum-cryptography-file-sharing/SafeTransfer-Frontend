import axios, {type AxiosError} from 'axios';

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

const LOGOUT_URL = '/api/auth/logout';
let isRedirectingToLogin = false;

apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const path = window.location.pathname;
        const isPublicPage = path === '/login' || path === '/register' || path.startsWith('/s/');
        const isLogoutRequest = error.config?.url === LOGOUT_URL;
        if (error.response?.status === 401 && !isPublicPage && !isLogoutRequest && !isRedirectingToLogin) {
            isRedirectingToLogin = true;
            await apiClient.post(LOGOUT_URL).catch(() => undefined);
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default apiClient;
