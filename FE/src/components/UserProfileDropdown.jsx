import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 12 && hour < 17) return 'Good Afternoon ☀️';
    if (hour >= 17) return 'Good Evening 🌙';
    return 'Good Morning 👋';
}

export default function UserProfileDropdown({ onLogout }) {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    const displayName = user && user.name ? user.name : 'Account';
    const displayEmail = user && user.email ? user.email : 'Sign in to access data';

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <div className="navbar-user-profile-wrapper" id="navbar-user-profile-wrapper" ref={wrapperRef}>
            <div
                className={`navbar-user-profile${isOpen ? ' active' : ''}`}
                id="navbar-user-profile-btn"
                role="button"
                tabIndex={0}
                aria-haspopup="true"
                aria-expanded={isOpen ? 'true' : 'false'}
                title="User account options"
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen((prev) => !prev);
                }}
            >
                <img
                    src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=120&auto=format&fit=crop&q=80"
                    alt="Pet Avatar"
                    className="user-avatar"
                    id="navbar-user-avatar"
                />
                <div className="user-info">
                    <span className="user-greeting" id="navbar-user-greeting">{getGreeting()}</span>
                    <span className="user-name" id="navbar-user-name">{displayName}</span>
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="user-chevron">
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </div>

            {/* Dropdown Menu */}
            <div
                className={`user-profile-dropdown${isOpen ? ' dropdown--show' : ''}`}
                id="user-profile-dropdown"
                role="menu"
                aria-label="User menu"
            >
                <div className="dropdown-header">
                    <span className="dropdown-user-name" id="dropdown-user-name">{displayName}</span>
                    <span className="dropdown-user-email" id="dropdown-user-email">{displayEmail}</span>
                </div>
                <div className="dropdown-divider"></div>
                <button
                    type="button"
                    className="dropdown-item dropdown-logout-btn"
                    id="btn-navbar-logout"
                    role="menuitem"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(false);
                        onLogout();
                    }}
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Log Out</span>
                </button>
            </div>
        </div>
    );
}
