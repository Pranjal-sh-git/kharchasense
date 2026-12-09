import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getToken, removeToken, setToken, setUnauthorizedHandler } from '../api/client';
import { getMeRequest, loginRequest, registerRequest } from '../api/authApi';
import { clearTransactionsStorage } from '../utils/guestStorage';

const STORAGE_KEY_CURRENT_USER = 'kharchaSenseCurrentUser';
const STORAGE_KEY_AUTH = 'kharchaSenseAuth';
const LEGACY_STORAGE_KEY_CURRENT_USER = 'expenseTrackCurrentUser';
const LEGACY_STORAGE_KEY_AUTH = 'expenseTrackAuth';

function readStoredUser() {
    try {
        const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER) || localStorage.getItem(LEGACY_STORAGE_KEY_CURRENT_USER);
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

function checkStoredAuth() {
    try {
        const token = getToken();
        const currentUser = readStoredUser();
        const isAuth = localStorage.getItem(STORAGE_KEY_AUTH) || localStorage.getItem(LEGACY_STORAGE_KEY_AUTH);
        return Boolean(token && currentUser && currentUser.email && (isAuth === 'true' || isAuth === true));
    } catch {
        return false;
    }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => (checkStoredAuth() ? readStoredUser() : null));
    const [authenticated, setAuthenticated] = useState(() => checkStoredAuth());
    const [authModal, setAuthModal] = useState({
        isOpen: false,
        tab: 'login',
        onSuccess: null,
        resetKey: 0,
    });

    const openAuthModal = useCallback(({ tab = 'login', onSuccess = null } = {}) => {
        setAuthModal((prev) => ({
            isOpen: true,
            tab,
            onSuccess,
            resetKey: prev.resetKey + 1,
        }));
    }, []);

    const closeAuthModal = useCallback(() => {
        setAuthModal((prev) => ({
            ...prev,
            isOpen: false,
            onSuccess: null,
            resetKey: prev.resetKey + 1,
        }));
    }, []);

    const switchAuthTab = useCallback((tab) => {
        setAuthModal((prev) => ({ ...prev, tab }));
    }, []);

    const login = useCallback(async (email, password) => {
        const trimmedEmail = (email || '').trim().toLowerCase();
        const trimmedPassword = (password || '').trim();

        if (!trimmedEmail || !trimmedPassword) {
            return { success: false, error: 'Please enter both email and password.' };
        }

        try {
            const response = await loginRequest({ email: trimmedEmail, password: trimmedPassword });
            const authData = response.data || {};
            const token = authData.token;
            const apiUser = authData.user || {};

            if (!token) {
                throw new Error('Authentication succeeded but no authorization token was received.');
            }

            setToken(token);

            const sessionUser = {
                id: apiUser.id || apiUser._id || '',
                name: apiUser.name || 'User',
                email: apiUser.email || trimmedEmail,
            };

            localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(sessionUser));
            localStorage.setItem(STORAGE_KEY_AUTH, 'true');

            setUser(sessionUser);
            setAuthenticated(true);

            return { success: true, user: sessionUser };
        } catch (error) {
            console.error('[authService.login error]:', error);
            return {
                success: false,
                error: error.message || 'Invalid email or password.',
            };
        }
    }, []);

    const signup = useCallback(async (name, email, password) => {
        const trimmedName = (name || '').trim();
        const trimmedEmail = (email || '').trim().toLowerCase();
        const trimmedPassword = (password || '').trim();

        if (!trimmedName) {
            return { success: false, error: 'Please enter your full name.' };
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
            return { success: false, error: 'Please enter a valid email address.' };
        }

        if (!trimmedPassword || trimmedPassword.length < 6) {
            return { success: false, error: 'Password must have at least 6 characters.' };
        }

        try {
            const response = await registerRequest({
                name: trimmedName,
                email: trimmedEmail,
                password: trimmedPassword,
            });

            const authData = response.data || {};
            const token = authData.token;
            const apiUser = authData.user || {};

            if (!token) {
                throw new Error('Registration succeeded but no authorization token was received.');
            }

            setToken(token);

            const sessionUser = {
                id: apiUser.id || apiUser._id || '',
                name: apiUser.name || trimmedName,
                email: apiUser.email || trimmedEmail,
            };

            localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(sessionUser));
            localStorage.setItem(STORAGE_KEY_AUTH, 'true');

            setUser(sessionUser);
            setAuthenticated(true);

            return { success: true, user: sessionUser };
        } catch (error) {
            console.error('[authService.signup error]:', error);
            return {
                success: false,
                error: error.message || 'Registration failed. Please try again.',
            };
        }
    }, []);

    const logout = useCallback(() => {
        const current = readStoredUser();
        const userId = current?.id;

        removeToken();
        try {
            localStorage.removeItem(STORAGE_KEY_AUTH);
            localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
            localStorage.removeItem(LEGACY_STORAGE_KEY_AUTH);
            localStorage.removeItem(LEGACY_STORAGE_KEY_CURRENT_USER);

            if (userId) {
                clearTransactionsStorage(userId);
            }
        } catch (e) {
            console.warn('[authService] Error clearing auth storage:', e);
        }

        setUser(null);
        setAuthenticated(false);
    }, []);

    const verifySession = useCallback(async () => {
        const token = getToken();
        if (!token) {
            logout();
            return null;
        }

        try {
            const response = await getMeRequest();
            const apiUser = response?.data?.user;
            if (apiUser) {
                const sessionUser = {
                    id: apiUser.id || apiUser._id || '',
                    name: apiUser.name,
                    email: apiUser.email,
                };
                localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(sessionUser));
                localStorage.setItem(STORAGE_KEY_AUTH, 'true');
                setUser(sessionUser);
                setAuthenticated(true);
                return sessionUser;
            }
            return readStoredUser();
        } catch (error) {
            if (error.status === 401) {
                console.warn('[authService] Session expired. Logging out.');
                logout();
            }
            return null;
        }
    }, [logout]);

    const didVerifyOnMountRef = useRef(false);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            logout();
        });
        return () => setUnauthorizedHandler(null);
    }, [logout]);

    useEffect(() => {
        if (didVerifyOnMountRef.current) return;
        didVerifyOnMountRef.current = true;
        if (checkStoredAuth()) {
            verifySession();
        }
    }, [verifySession]);

    const value = useMemo(
        () => ({
            user,
            isAuthenticated: authenticated,
            authModal,
            openAuthModal,
            closeAuthModal,
            switchAuthTab,
            login,
            signup,
            logout,
        }),
        [user, authenticated, authModal, openAuthModal, closeAuthModal, switchAuthTab, login, signup, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
