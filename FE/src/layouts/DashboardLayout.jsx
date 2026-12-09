import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import DateRangePicker from '../components/DateRangePicker';
import UserProfileDropdown from '../components/UserProfileDropdown';
import ServerStatusBanner from '../components/ServerStatusBanner';

const PAGE_META = {
    overview: {
        title: 'Overview',
        subtitle: 'Your expense summary at a glance',
    },
    analytics: {
        title: 'Analytics',
        subtitle: 'Detailed spending analysis and trends',
    },
    transactions: {
        title: 'Transactions',
        subtitle: 'Add, manage, and review all your transactions',
    },
    'anomaly-insights': {
        title: 'Anomaly Insights',
        subtitle: 'Statistical outlier detection and reporting',
    },
};

function resolveSection(pathname) {
    if (pathname.startsWith('/analytics')) return 'analytics';
    if (pathname.startsWith('/transactions')) return 'transactions';
    if (pathname.startsWith('/anomaly-insights') || pathname.startsWith('/anomalies')) return 'anomaly-insights';
    return 'overview';
}

export default function DashboardLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const {
        analyzedTransactions,
        backendData,
        dateFilteredTransactions,
        connectionStatus,
        unavailableError,
        clearInMemoryState,
    } = useTransactions();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const activeSection = resolveSection(location.pathname);
    const meta = PAGE_META[activeSection] || PAGE_META.overview;

    useEffect(() => {
        document.body.classList.remove('in-landing');
        document.body.classList.add('in-dashboard');
        return () => {
            document.body.classList.remove('in-dashboard');
        };
    }, []);

    // Close mobile sidebar on route change
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    const handleNavigate = (sectionId) => {
        setSidebarOpen(false);
        navigate(`/${sectionId}`);
    };

    const handleLogout = () => {
        clearInMemoryState();
        logout();
        navigate('/');
    };

    // Sidebar record & anomaly counts matching dashboard.js
    const isHardUnavailable = Boolean(unavailableError && !connectionStatus.isInMemory);
    const totalCount = isHardUnavailable
        ? '--'
        : backendData?.summary?.totalTransactions ?? backendData?.summary?.transactionCount ?? dateFilteredTransactions.length;

    const anomalyCount = isHardUnavailable
        ? '--'
        : backendData?.anomalySummary?.anomalyCount ??
          backendData?.anomalies?.anomalies?.length ??
          analyzedTransactions.filter((t) => Boolean(t.isAnomaly)).length;

    const { isOnline, statusMessage, isInMemory } = connectionStatus;
    const syncStatusClass = isOnline ? 'src-status' : 'src-status src-status--danger';
    const syncDotClass = isOnline ? 'status-pulse-dot' : 'status-pulse-dot status-pulse-dot--danger';
    const syncText = isOnline
        ? statusMessage || 'Synced just now'
        : statusMessage || (isInMemory ? 'Connection lost (In-memory)' : 'Unable to sync with server');
    const anomalyStatusText = isOnline ? 'Active alerts' : 'Server offline';

    return (
        <>
            {/* Mobile sidebar backdrop */}
            <div
                className={`sidebar-overlay${sidebarOpen ? ' overlay--visible' : ''}`}
                id="sidebar-overlay"
                aria-hidden="true"
                onClick={() => setSidebarOpen(false)}
            ></div>

            <div className="app-shell" id="app-dashboard-view" style={{ display: 'flex' }}>
                {/* LEFT SIDEBAR NAVIGATION */}
                <aside
                    className={`sidebar${sidebarOpen ? ' sidebar--open' : ''}`}
                    id="app-sidebar"
                    role="navigation"
                    aria-label="Main navigation"
                >
                    {/* Brand / Logo */}
                    <div
                        className="sidebar-brand"
                        style={{ cursor: 'pointer' }}
                        title="Return to Home / Landing Page"
                        onClick={() => navigate('/landing')}
                    >
                        <div className="brand-logo-container">
                            <span className="brand-logo-circle">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                    <path d="M2 12h20" />
                                </svg>
                            </span>
                            <div className="brand-logo-text">
                                <span className="brand-name">KharchaSense</span>
                                <span className="brand-tagline">Anomaly Tracker</span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="sidebar-nav" aria-label="Sections">
                        <ul className="nav-list" role="list">
                            <li role="listitem">
                                <button
                                    type="button"
                                    className={`nav-link${activeSection === 'overview' ? ' active' : ''}`}
                                    data-section="overview"
                                    id="nav-overview"
                                    aria-current={activeSection === 'overview' ? 'page' : undefined}
                                    title="Overview"
                                    onClick={() => handleNavigate('overview')}
                                >
                                    <span className="nav-icon-wrap">
                                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <rect x="3" y="3" width="7" height="7" rx="1.5" />
                                            <rect x="14" y="3" width="7" height="7" rx="1.5" />
                                            <rect x="14" y="14" width="7" height="7" rx="1.5" />
                                            <rect x="3" y="14" width="7" height="7" rx="1.5" />
                                        </svg>
                                    </span>
                                    <span className="nav-label">Overview</span>
                                </button>
                            </li>

                            <li role="listitem">
                                <button
                                    type="button"
                                    className={`nav-link${activeSection === 'analytics' ? ' active' : ''}`}
                                    data-section="analytics"
                                    id="nav-analytics"
                                    aria-current={activeSection === 'analytics' ? 'page' : undefined}
                                    title="Analytics"
                                    onClick={() => handleNavigate('analytics')}
                                >
                                    <span className="nav-icon-wrap">
                                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <line x1="18" y1="20" x2="18" y2="10" />
                                            <line x1="12" y1="20" x2="12" y2="4" />
                                            <line x1="6" y1="20" x2="6" y2="14" />
                                        </svg>
                                    </span>
                                    <span className="nav-label">Analytics</span>
                                </button>
                            </li>

                            <li role="listitem">
                                <button
                                    type="button"
                                    className={`nav-link${activeSection === 'transactions' ? ' active' : ''}`}
                                    data-section="transactions"
                                    id="nav-transactions"
                                    aria-current={activeSection === 'transactions' ? 'page' : undefined}
                                    title="Transactions"
                                    onClick={() => handleNavigate('transactions')}
                                >
                                    <span className="nav-icon-wrap">
                                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                                            <rect x="9" y="3" width="6" height="4" rx="1" />
                                            <line x1="9" y1="12" x2="15" y2="12" />
                                            <line x1="9" y1="16" x2="13" y2="16" />
                                        </svg>
                                    </span>
                                    <span className="nav-label">Transactions</span>
                                </button>
                            </li>

                            <li role="listitem">
                                <button
                                    type="button"
                                    className={`nav-link${activeSection === 'anomaly-insights' ? ' active' : ''}`}
                                    data-section="anomaly-insights"
                                    id="nav-anomaly-insights"
                                    aria-current={activeSection === 'anomaly-insights' ? 'page' : undefined}
                                    title="Anomaly Insights"
                                    onClick={() => handleNavigate('anomaly-insights')}
                                >
                                    <span className="nav-icon-wrap">
                                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                            <line x1="12" y1="9" x2="12" y2="13" />
                                            <line x1="12" y1="17" x2="12.01" y2="17" />
                                        </svg>
                                    </span>
                                    <span className="nav-label">Anomaly Insights</span>
                                </button>
                            </li>
                        </ul>
                    </nav>

                    {/* Sidebar Stats Container */}
                    <div className="sidebar-stats-container">
                        <div className="sidebar-records-card">
                            <div className="src-icon src-icon--records">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                                    <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
                                </svg>
                            </div>
                            <div className="src-text">
                                <span className="src-label">Total Records</span>
                                <span className="src-value" id="sidebar-record-count">{totalCount}</span>
                                <span className={syncStatusClass} id="sidebar-sync-status">
                                    <span className={syncDotClass} id="sidebar-sync-dot"></span>{' '}
                                    <span id="sidebar-sync-text">{syncText}</span>
                                </span>
                            </div>
                        </div>

                        <div className="sidebar-records-card sidebar-records-card--anomaly">
                            <div className="src-icon src-icon--anomalies">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                    <line x1="12" y1="9" x2="12" y2="13" />
                                    <line x1="12" y1="17" x2="12.01" y2="17" />
                                </svg>
                            </div>
                            <div className="src-text">
                                <span className="src-label">Anomalies Detected</span>
                                <span className="src-value src-value--danger" id="sidebar-anomaly-count">{anomalyCount}</span>
                                <span className="src-status src-status--danger" id="sidebar-anomaly-status">
                                    <span className="status-pulse-dot status-pulse-dot--danger" id="sidebar-anomaly-dot"></span>{' '}
                                    <span id="sidebar-anomaly-text">{anomalyStatusText}</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Logout button */}
                    <div className="sidebar-logout">
                        <button className="btn-logout" type="button" onClick={handleLogout}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            <span>Logout</span>
                        </button>
                    </div>
                </aside>

                {/* MAIN AREA */}
                <div className="main-area" id="main-area">
                    <header className="top-navbar">
                        <div className="navbar-page-info">
                            <button
                                className="sidebar-toggle"
                                id="sidebar-toggle"
                                aria-label="Toggle navigation sidebar"
                                aria-controls="app-sidebar"
                                onClick={() => setSidebarOpen((prev) => !prev)}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="3" y1="12" x2="21" y2="12" />
                                    <line x1="3" y1="18" x2="21" y2="18" />
                                </svg>
                            </button>
                            <div className="page-title-wrap">
                                <h1 className="navbar-page-title" id="page-title">{meta.title}</h1>
                                <p className="navbar-page-subtitle" id="page-subtitle">{meta.subtitle}</p>
                            </div>
                        </div>

                        <div className="navbar-center" id="navbar-center">
                            <button
                                type="button"
                                className="btn-navbar-home"
                                id="btn-navbar-home"
                                title="Return to Home / Landing Page"
                                onClick={() => navigate('/landing')}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                </svg>
                                <span>Home</span>
                            </button>
                        </div>

                        <div className="navbar-controls-right">
                            <DateRangePicker />

                            <button
                                className="btn-navbar-primary"
                                id="btn-add-transaction-nav"
                                title="Go to Transactions to add a new entry"
                                onClick={() => handleNavigate('transactions')}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="16" />
                                    <line x1="8" y1="12" x2="16" y2="12" />
                                </svg>
                                <span>Add Transaction</span>
                            </button>

                            <UserProfileDropdown onLogout={handleLogout} />
                        </div>
                    </header>

                    <main className="content-area" id="main-content">
                        <ServerStatusBanner />
                        <Outlet />
                    </main>
                </div>
            </div>
        </>
    );
}
