import apiClient from './client';

export function loginRequest({ email, password }) {
    return apiClient.post('/api/auth/login', { email, password });
}

export function registerRequest({ name, email, password }) {
    return apiClient.post('/api/auth/register', { name, email, password });
}

export function getMeRequest() {
    return apiClient.get('/api/auth/me');
}
