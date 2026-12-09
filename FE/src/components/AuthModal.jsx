import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

function EyeIcon({ visible }) {
    if (visible) {
        return (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
        );
    }
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export default function AuthModal({ onAuthSuccess }) {
    const { authModal, closeAuthModal, switchAuthTab, login, signup } = useAuth();
    const { isOpen, tab, resetKey } = authModal;

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    const [showLoginPw, setShowLoginPw] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [loginBtnState, setLoginBtnState] = useState('idle'); // 'idle' | 'loading' | 'success'

    const [signupName, setSignupName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [signupConfirm, setSignupConfirm] = useState('');
    const [showSignupPw, setShowSignupPw] = useState(false);
    const [showSignupConfirmPw, setShowSignupConfirmPw] = useState(false);
    const [signupError, setSignupError] = useState('');
    const [signupBtnState, setSignupBtnState] = useState('idle');

    const loginEmailRef = useRef(null);
    const signupNameRef = useRef(null);

    // Reset all fields when modal opens/closes
    useEffect(() => {
        setLoginEmail('');
        setLoginPassword('');
        setShowLoginPw(false);
        setLoginError('');
        setLoginBtnState('idle');

        setSignupName('');
        setSignupEmail('');
        setSignupPassword('');
        setSignupConfirm('');
        setShowSignupPw(false);
        setShowSignupConfirmPw(false);
        setSignupError('');
        setSignupBtnState('idle');
    }, [resetKey]);

    // Body overflow lock & focus management
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            const timer = setTimeout(() => {
                if (tab === 'login') {
                    loginEmailRef.current?.focus();
                } else {
                    signupNameRef.current?.focus();
                }
            }, 150);
            return () => clearTimeout(timer);
        } else {
            document.body.style.overflow = '';
        }
    }, [isOpen, tab]);

    // Escape key listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                closeAuthModal();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, closeAuthModal]);

    const handleTabSwitch = (nextTab) => {
        setLoginError('');
        setSignupError('');
        switchAuthTab(nextTab);
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setLoginError('');

        const email = loginEmail.trim();
        const password = loginPassword;

        if (!email || !password) {
            setLoginError('Please fill in both email and password.');
            return;
        }

        setLoginBtnState('loading');

        try {
            const res = await login(email, password);
            if (!res.success) {
                setLoginBtnState('idle');
                setLoginError(res.error || 'Invalid email or password.');
                return;
            }

            setLoginBtnState('success');
            const callback = authModal.onSuccess || onAuthSuccess;
            setTimeout(() => {
                closeAuthModal();
                if (typeof callback === 'function') {
                    callback();
                }
            }, 350);
        } catch (err) {
            setLoginBtnState('idle');
            setLoginError(err.message || 'Authentication failed. Please try again.');
        }
    };

    const handleSignupSubmit = async (e) => {
        e.preventDefault();
        setSignupError('');

        const name = signupName.trim();
        const email = signupEmail.trim();
        const password = signupPassword;
        const confirm = signupConfirm;

        if (!name) {
            setSignupError('Please enter your full name.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            setSignupError('Please enter a valid email address.');
            return;
        }

        if (!password || password.length < 6) {
            setSignupError('Password must have at least 6 characters.');
            return;
        }

        if (password !== confirm) {
            setSignupError('Passwords do not match.');
            return;
        }

        setSignupBtnState('loading');

        try {
            const res = await signup(name, email, password);
            if (!res.success) {
                setSignupBtnState('idle');
                setSignupError(res.error || 'Registration failed. Please try again.');
                return;
            }

            setSignupBtnState('success');
            const callback = authModal.onSuccess || onAuthSuccess;
            setTimeout(() => {
                closeAuthModal();
                if (typeof callback === 'function') {
                    callback();
                }
            }, 350);
        } catch (err) {
            setSignupBtnState('idle');
            setSignupError(err.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div
            className={`auth-modal-backdrop${isOpen ? ' auth-modal--visible' : ''}`}
            id="auth-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    closeAuthModal();
                }
            }}
        >
            <div className="auth-modal-container">
                {/* Top Close Button */}
                <button
                    type="button"
                    className="auth-close-btn"
                    id="auth-modal-close-btn"
                    aria-label="Close authentication modal"
                    onClick={closeAuthModal}
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                {/* Header Section */}
                <div className="auth-header">
                    <div className="auth-brand-badge">
                        <span className="auth-brand-icon">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                            </svg>
                        </span>
                        <span>Welcome to KharchaSense</span>
                    </div>
                    <h2 className="auth-title" id="auth-modal-title">Take control of your spending.</h2>
                    <p className="auth-subtitle">Track expenses, understand patterns, and detect unusual spending.</p>
                </div>

                {/* Segmented Switcher [ Sign In | Create Account ] */}
                <div className="auth-tabs-nav">
                    <button
                        type="button"
                        className={`auth-tab-btn${tab === 'login' ? ' auth-tab--active' : ''}`}
                        id="auth-tab-login"
                        onClick={() => handleTabSwitch('login')}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        className={`auth-tab-btn${tab === 'signup' ? ' auth-tab--active' : ''}`}
                        id="auth-tab-signup"
                        onClick={() => handleTabSwitch('signup')}
                    >
                        Create Account
                    </button>
                </div>

                {/* Forms Wrapper */}
                <div className="auth-forms-wrapper">
                    {/* 1. LOGIN FORM VIEW */}
                    <div
                        className={`auth-form-view${tab === 'login' ? ' auth-form--active' : ''}`}
                        id="auth-view-login"
                    >
                        <div
                            className={`auth-error-alert${loginError ? ' auth-error--show' : ''}`}
                            id="auth-login-error"
                        >
                            {loginError}
                        </div>

                        <form className="auth-form" id="auth-login-form" noValidate onSubmit={handleLoginSubmit}>
                            <div className="auth-field-group">
                                <label htmlFor="login-email" className="auth-field-label">Email Address</label>
                                <div className="auth-input-wrap">
                                    <input
                                        ref={loginEmailRef}
                                        type="email"
                                        id="login-email"
                                        className="auth-input"
                                        placeholder="name@example.com"
                                        required
                                        autoComplete="email"
                                        value={loginEmail}
                                        onChange={(e) => setLoginEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="auth-field-group">
                                <label htmlFor="login-password" className="auth-field-label">Password</label>
                                <div className="auth-input-wrap">
                                    <input
                                        type={showLoginPw ? 'text' : 'password'}
                                        id="login-password"
                                        className="auth-input auth-input--has-icon"
                                        placeholder="••••••••"
                                        required
                                        autoComplete="current-password"
                                        value={loginPassword}
                                        onChange={(e) => setLoginPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        data-target="login-password"
                                        title={showLoginPw ? 'Hide password' : 'Show password'}
                                        aria-label="Toggle password visibility"
                                        onClick={() => setShowLoginPw((v) => !v)}
                                    >
                                        <EyeIcon visible={showLoginPw} />
                                    </button>
                                </div>
                            </div>

                            <div className="auth-options-row">
                                <label className="auth-remember-label">
                                    <input
                                        type="checkbox"
                                        id="login-remember"
                                        className="auth-remember-checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                    <span>Remember me</span>
                                </label>
                                <a
                                    href="#landing"
                                    className="auth-forgot-link"
                                    id="login-forgot"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        alert('Demo Mode: Use your demo password or create a new account.');
                                    }}
                                >
                                    Forgot password?
                                </a>
                            </div>

                            <button
                                type="submit"
                                className={`auth-submit-btn${loginBtnState === 'success' ? ' auth-submit--success' : ''}`}
                                id="login-submit-btn"
                                disabled={loginBtnState !== 'idle'}
                            >
                                {loginBtnState === 'loading' && (
                                    <>
                                        <span className="auth-spinner"></span>
                                        <span>Signing you in...</span>
                                    </>
                                )}
                                {loginBtnState === 'success' && <span>✓ Verified!</span>}
                                {loginBtnState === 'idle' && (
                                    <>
                                        <span>Sign In to Dashboard</span>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                            <polyline points="12 5 19 12 12 19" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* 2. SIGNUP FORM VIEW */}
                    <div
                        className={`auth-form-view${tab === 'signup' ? ' auth-form--active' : ''}`}
                        id="auth-view-signup"
                    >
                        <div
                            className={`auth-error-alert${signupError ? ' auth-error--show' : ''}`}
                            id="auth-signup-error"
                        >
                            {signupError}
                        </div>

                        <form className="auth-form" id="auth-signup-form" noValidate onSubmit={handleSignupSubmit}>
                            <div className="auth-field-group">
                                <label htmlFor="signup-name" className="auth-field-label">Full Name</label>
                                <div className="auth-input-wrap">
                                    <input
                                        ref={signupNameRef}
                                        type="text"
                                        id="signup-name"
                                        className="auth-input"
                                        placeholder="e.g. Alex"
                                        required
                                        autoComplete="name"
                                        value={signupName}
                                        onChange={(e) => setSignupName(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="auth-field-group">
                                <label htmlFor="signup-email" className="auth-field-label">Email Address</label>
                                <div className="auth-input-wrap">
                                    <input
                                        type="email"
                                        id="signup-email"
                                        className="auth-input"
                                        placeholder="name@example.com"
                                        required
                                        autoComplete="email"
                                        value={signupEmail}
                                        onChange={(e) => setSignupEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="auth-field-group">
                                <label htmlFor="signup-password" className="auth-field-label">Password</label>
                                <div className="auth-input-wrap">
                                    <input
                                        type={showSignupPw ? 'text' : 'password'}
                                        id="signup-password"
                                        className="auth-input auth-input--has-icon"
                                        placeholder="At least 6 characters"
                                        required
                                        autoComplete="new-password"
                                        value={signupPassword}
                                        onChange={(e) => setSignupPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        data-target="signup-password"
                                        title={showSignupPw ? 'Hide password' : 'Show password'}
                                        aria-label="Toggle password visibility"
                                        onClick={() => setShowSignupPw((v) => !v)}
                                    >
                                        <EyeIcon visible={showSignupPw} />
                                    </button>
                                </div>
                            </div>

                            <div className="auth-field-group">
                                <label htmlFor="signup-confirm-password" className="auth-field-label">Confirm Password</label>
                                <div className="auth-input-wrap">
                                    <input
                                        type={showSignupConfirmPw ? 'text' : 'password'}
                                        id="signup-confirm-password"
                                        className="auth-input auth-input--has-icon"
                                        placeholder="Re-enter your password"
                                        required
                                        autoComplete="new-password"
                                        value={signupConfirm}
                                        onChange={(e) => setSignupConfirm(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        data-target="signup-confirm-password"
                                        title={showSignupConfirmPw ? 'Hide password' : 'Show password'}
                                        aria-label="Toggle password visibility"
                                        onClick={() => setShowSignupConfirmPw((v) => !v)}
                                    >
                                        <EyeIcon visible={showSignupConfirmPw} />
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className={`auth-submit-btn${signupBtnState === 'success' ? ' auth-submit--success' : ''}`}
                                id="signup-submit-btn"
                                disabled={signupBtnState !== 'idle'}
                            >
                                {signupBtnState === 'loading' && (
                                    <>
                                        <span className="auth-spinner"></span>
                                        <span>Creating account...</span>
                                    </>
                                )}
                                {signupBtnState === 'success' && <span>✓ Account Created!</span>}
                                {signupBtnState === 'idle' && (
                                    <>
                                        <span>Create Account</span>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                            <polyline points="12 5 19 12 12 19" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Demo Hint */}
                <div className="auth-demo-hint">
                    Demo Account: <code>test@kharchasense.app</code> • <code>password123</code>
                </div>
            </div>
        </div>
    );
}
