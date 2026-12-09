import axios from 'axios';

const TOKEN_KEY = 'kharchaSenseToken';
const LEGACY_TOKEN_KEY = 'token';
let unauthorizedHandler = null;

/**
 * Register a callback invoked when a protected request returns HTTP 401.
 */
export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

export function getApiBaseUrl() {
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl && typeof envUrl === 'string') {
        return envUrl.replace(/\/+$/, '');
    }
    return 'http://localhost:5000';
}

export function getToken() {
    try {
        return localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY) || null;
    } catch (e) {
        console.warn('[apiClient] Could not access localStorage for token:', e);
        return null;
    }
}

export function setToken(token) {
    try {
        if (token) {
            localStorage.setItem(TOKEN_KEY, token);
        } else {
            removeToken();
        }
    } catch (e) {
        console.warn('[apiClient] Could not persist token to localStorage:', e);
    }
}

export function removeToken() {
    try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(LEGACY_TOKEN_KEY);
    } catch (e) {
        console.warn('[apiClient] Could not remove token from localStorage:', e);
    }
}

const apiClient = axios.create({
    baseURL: getApiBaseUrl(),
    withCredentials: true,
    headers: {
        Accept: 'application/json',
    },
});

apiClient.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token && !config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (!error.response) {
            const baseUrl = getApiBaseUrl();
            console.error(
                `[apiClient] Network failure: ${(error.config?.method || 'GET').toUpperCase()} ${baseUrl}${error.config?.url || ''}`,
                error
            );
            const serverHint = baseUrl.includes('localhost')
                ? 'Please ensure the local backend server is active on port 5000.'
                : 'Please verify internet connectivity or allow a moment if the cloud server is waking up from idle state.';
            return Promise.reject(
                new Error(`Unable to connect to KharchaSense backend server at ${baseUrl}. ${serverHint}`)
            );
        }

        const { status, data } = error.response;
        let errorMessage = `Request failed with status ${status}`;
        if (data && typeof data === 'object') {
            errorMessage = data.message || data.error || errorMessage;
        } else if (typeof data === 'string' && data.trim()) {
            errorMessage = data;
        }

        const apiError = new Error(errorMessage);
        apiError.status = status;
        apiError.data = data;

        const requestUrl = String(error.config?.url || '');
        const isAuthAttempt =
            requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');
        if (status === 401 && !isAuthAttempt && typeof unauthorizedHandler === 'function') {
            unauthorizedHandler();
        }

        return Promise.reject(apiError);
    }
);

export default apiClient;
