import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, openAuthModal } = useAuth();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        document.body.classList.remove('in-dashboard');
        document.body.classList.add('in-landing');
        if (location.hash) {
            const target = document.querySelector(location.hash);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
        } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
        return () => {
            document.body.classList.remove('in-landing');
        };
    }, [location.hash]);

    // Sticky navbar blur/shadow on scroll
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Scroll reveal IntersectionObserver
    useEffect(() => {
        const revealElements = document.querySelectorAll('#landing-page-view .reveal-on-scroll');
        if (!revealElements.length) return;

        if (!('IntersectionObserver' in window)) {
            revealElements.forEach((el) => el.classList.add('revealed'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px',
            }
        );

        revealElements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const handleDashboardTrigger = (e) => {
        e.preventDefault();
        if (isAuthenticated) {
            navigate('/overview');
        } else {
            openAuthModal({
                tab: 'login',
                onSuccess: () => {
                    navigate('/overview');
                },
            });
        }
    };

    const handleSmoothScroll = (e, targetId) => {
        e.preventDefault();
        if (targetId === '#landing' || targetId === '#') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        const el = document.querySelector(targetId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div id="landing-page-view" style={{ display: 'flex' }}>
            {/* 1. Sticky Navigation Bar */}
            <header className={`landing-navbar${scrolled ? ' landing-navbar--scrolled' : ''}`} id="landing-navbar">
                <div className="navbar-inner">
                    {/* Left: Logo & Wordmark */}
                    <a
                        href="#landing"
                        className="landing-logo"
                        id="landing-logo-btn"
                        title="KharchaSense Home"
                        onClick={(e) => handleSmoothScroll(e, '#landing')}
                    >
                        <span className="landing-logo-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                <path d="M2 12h20" />
                            </svg>
                        </span>
                        <span className="landing-logo-text">KharchaSense</span>
                    </a>

                    {/* Center: In-Page Links */}
                    <ul className="landing-nav-links">
                        <li>
                            <a
                                href="#features-section"
                                className="landing-nav-link"
                                onClick={(e) => handleSmoothScroll(e, '#features-section')}
                            >
                                Features
                            </a>
                        </li>
                        <li>
                            <a
                                href="#how-it-works-section"
                                className="landing-nav-link"
                                onClick={(e) => handleSmoothScroll(e, '#how-it-works-section')}
                            >
                                How it Works
                            </a>
                        </li>
                        <li>
                            <a
                                href="#why-section"
                                className="landing-nav-link"
                                onClick={(e) => handleSmoothScroll(e, '#why-section')}
                            >
                                Why KharchaSense
                            </a>
                        </li>
                    </ul>

                    {/* Right: Get Started CTA */}
                    <div className="landing-nav-actions">
                        <button
                            type="button"
                            className="btn-explore-dashboard"
                            id="btn-landing-nav-explore"
                            title={isAuthenticated ? 'Go to your KharchaSense Dashboard' : 'Get Started with KharchaSense'}
                            onClick={handleDashboardTrigger}
                        >
                            <span>{isAuthenticated ? 'Go to Dashboard' : 'Get Started'}</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Hero Section */}
            <section className="landing-hero" id="hero-section">
                <div className="hero-glow-bg" aria-hidden="true"></div>

                <div className="landing-container">
                    <div className="hero-grid">
                        {/* Left Hero Column */}
                        <div className="hero-content reveal-on-scroll">
                            <h1 className="hero-headline">
                                Understand your spending. Detect what <span className="text-accent">doesn’t belong.</span>
                            </h1>

                            <p className="hero-description">
                                KharchaSense analyzes your transactions, identifies recurring expenses, and detects unusual spending patterns using advanced statistical intelligence.
                            </p>

                            <div className="hero-cta-group">
                                <button
                                    type="button"
                                    className="btn-hero-primary"
                                    id="btn-hero-explore-dashboard"
                                    title={isAuthenticated ? 'Go to your KharchaSense Dashboard' : 'Open KharchaSense Dashboard'}
                                    onClick={handleDashboardTrigger}
                                >
                                    <span>{isAuthenticated ? 'Go to Dashboard' : 'Explore Dashboard'}</span>
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                        <polyline points="12 5 19 12 12 19" />
                                    </svg>
                                </button>
                                <a
                                    href="#how-it-works-section"
                                    className="btn-hero-secondary"
                                    id="btn-hero-how-it-works"
                                    onClick={(e) => handleSmoothScroll(e, '#how-it-works-section')}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                    <span>See How It Works</span>
                                </a>
                            </div>
                        </div>

                        {/* Right Hero Column: Floating Realistic Dashboard Preview */}
                        <div className="hero-preview-wrapper reveal-on-scroll reveal-delay-200">
                            <div className="dashboard-mockup-frame">
                                {/* Mini Sidebar */}
                                <div className="mockup-sidebar">
                                    <div className="mockup-sidebar-top">
                                        <div className="mockup-brand">
                                            <span className="mockup-brand-icon">
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                    <circle cx="12" cy="12" r="10" />
                                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                                </svg>
                                            </span>
                                            <span className="mockup-brand-name">KharchaSense</span>
                                        </div>
                                        <div className="mockup-nav-list">
                                            <div className="mockup-nav-item mockup-nav-item--active">
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
                                                <span>Overview</span>
                                            </div>
                                            <div className="mockup-nav-item">
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
                                                <span>Analytics</span>
                                            </div>
                                            <div className="mockup-nav-item">
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /></svg>
                                                <span>Transactions</span>
                                            </div>
                                            <div className="mockup-nav-item">
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /></svg>
                                                <span>Anomaly Insights</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mockup-sidebar-bottom">
                                        <div className="mockup-stat-pill">
                                            <span>Total Records</span>
                                            <b>128 Entries</b>
                                        </div>
                                        <div className="mockup-logout">
                                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                                            <span>Logout</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Mockup Main Display Area */}
                                <div className="mockup-main">
                                    <div className="mockup-header">
                                        <div className="mockup-search-pill">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                                            <span>Search transactions, categories...</span>
                                        </div>
                                        <div className="mockup-header-right">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /></svg>
                                            <span>Apr 01 - Apr 30, 2025</span>
                                            <div className="mockup-user-avatar"></div>
                                        </div>
                                    </div>

                                    <div className="mockup-metric-grid">
                                        <div className="mockup-metric-card">
                                            <div className="mmc-label">Total Expenses</div>
                                            <div className="mmc-val">₹48,650.75</div>
                                            <div className="mmc-delta">↑ 12.4% vs last month</div>
                                        </div>
                                        <div className="mockup-metric-card">
                                            <div className="mmc-label">Total Transactions</div>
                                            <div className="mmc-val">32</div>
                                            <div className="mmc-delta">↑ 6 vs last month</div>
                                        </div>
                                        <div className="mockup-metric-card">
                                            <div className="mmc-label">Anomalies Detected</div>
                                            <div className="mmc-val" style={{ color: '#ef4444' }}>3</div>
                                            <div className="mmc-delta mmc-delta--danger">↑ 2 vs last month</div>
                                        </div>
                                        <div className="mockup-metric-card">
                                            <div className="mmc-label">Recurring Expenses</div>
                                            <div className="mmc-val">₹28,450.00</div>
                                            <div className="mmc-delta">↑ 8.7% vs last month</div>
                                        </div>
                                    </div>

                                    <div className="mockup-charts-grid">
                                        <div className="mockup-chart-box">
                                            <div className="mcb-header">
                                                <span>Daily Spending Trend</span>
                                                <span className="mcb-pill">This Month ▾</span>
                                            </div>
                                            <div className="mockup-trend-svg-wrap">
                                                <svg className="mockup-trend-svg" viewBox="0 0 280 80" fill="none">
                                                    <defs>
                                                        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="0%" stopColor="#5BC236" stopOpacity="0.25" />
                                                            <stop offset="100%" stopColor="#5BC236" stopOpacity="0" />
                                                        </linearGradient>
                                                    </defs>
                                                    <path d="M0,60 Q35,40 70,55 T140,25 T210,65 T280,30 L280,80 L0,80 Z" fill="url(#trendFill)" />
                                                    <path d="M0,60 Q35,40 70,55 T140,25 T210,65 T280,30" stroke="#5BC236" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                                                    <circle cx="140" cy="25" r="4.5" fill="#5BC236" stroke="#ffffff" strokeWidth="2" />
                                                </svg>
                                                <div className="mockup-chart-tooltip">
                                                    <span>18 Apr 2025</span>
                                                    <b>₹2,850.50</b>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mockup-chart-box">
                                            <div className="mcb-header">
                                                <span>Category Breakdown</span>
                                            </div>
                                            <div className="mockup-donut-wrap">
                                                <svg className="mockup-donut-svg" viewBox="0 0 36 36">
                                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#e2e8f0" strokeWidth="5" />
                                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#5BC236" strokeWidth="5" strokeDasharray="42 58" strokeDashoffset="25" />
                                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#3b82f6" strokeWidth="5" strokeDasharray="20 80" strokeDashoffset="83" />
                                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#eab308" strokeWidth="5" strokeDasharray="15 85" strokeDashoffset="63" />
                                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#ec4899" strokeWidth="5" strokeDasharray="10 90" strokeDashoffset="48" />
                                                    <text x="18" y="17" textAnchor="middle" fontSize="3.5" fontWeight="bold" fill="#111827">₹48,650</text>
                                                    <text x="18" y="21" textAnchor="middle" fontSize="2.2" fill="#94a3b8">Total</text>
                                                </svg>
                                                <div className="mockup-legend-list">
                                                    <div className="legend-item"><span className="legend-dot" style={{ background: '#5BC236' }}></span><span>Subscriptions 42%</span></div>
                                                    <div className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }}></span><span>Rent 20%</span></div>
                                                    <div className="legend-item"><span className="legend-dot" style={{ background: '#eab308' }}></span><span>Utilities 15%</span></div>
                                                    <div className="legend-item"><span className="legend-dot" style={{ background: '#ec4899' }}></span><span>Groceries 10%</span></div>
                                                    <div className="legend-item"><span className="legend-dot" style={{ background: '#8b5cf6' }}></span><span>Transport 7%</span></div>
                                                    <div className="legend-item"><span className="legend-dot" style={{ background: '#cbd5e1' }}></span><span>Others 6%</span></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Overlapping Anomaly Alert */}
                            <div className="hero-floating-alert">
                                <div className="alert-left">
                                    <div className="alert-icon-box">⚠</div>
                                    <div>
                                        <div className="alert-title">Unusual Transaction Detected</div>
                                        <div className="alert-sub">Adobe Subscription of ₹10,000 is deviating from your normal pattern.</div>
                                    </div>
                                </div>
                                <span className="alert-chevron">›</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Trust Bar Section */}
            <section className="landing-trust-section" id="why-section">
                <div className="landing-container">
                    <div className="trust-bar-card reveal-on-scroll">
                        <div className="trust-item">
                            <div className="trust-icon-circle">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="trust-item-title">100% Secure</h4>
                                <p className="trust-item-desc">Your data is encrypted and never shared.</p>
                            </div>
                        </div>

                        <div className="trust-item">
                            <div className="trust-icon-circle">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                                    <polyline points="17 6 23 6 23 12" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="trust-item-title">Smart Analytics</h4>
                                <p className="trust-item-desc">Get insights that help you make better decisions.</p>
                            </div>
                        </div>

                        <div className="trust-item">
                            <div className="trust-icon-circle">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="trust-item-title">Real-time Detection</h4>
                                <p className="trust-item-desc">Detect unusual expenses as they happen.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Features Section */}
            <section className="landing-features-section" id="features-section">
                <div className="landing-container">
                    <div className="section-header-center reveal-on-scroll">
                        <h2 className="section-title-large">
                            Powerful features for <span className="text-accent">smarter financial control</span>
                        </h2>
                    </div>

                    <div className="features-grid-3col">
                        <div className="feature-premium-card reveal-on-scroll reveal-delay-100">
                            <div className="fpc-icon-circle">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                            </div>
                            <h3 className="fpc-title">Track Everything</h3>
                            <p className="fpc-desc">Add and categorize all your transactions in one place with ease and clarity.</p>

                            <div className="fpc-visual-box">
                                <div className="mini-tx-row">
                                    <div className="mini-tx-left"><span className="mini-tx-dot"></span><span className="mini-tx-bar"></span></div>
                                    <span className="mini-tx-val"></span>
                                </div>
                                <div className="mini-tx-row">
                                    <div className="mini-tx-left"><span className="mini-tx-dot" style={{ background: '#3b82f6' }}></span><span className="mini-tx-bar" style={{ width: '50px' }}></span></div>
                                    <span className="mini-tx-val" style={{ width: '25px' }}></span>
                                </div>
                                <div className="mini-tx-row">
                                    <div className="mini-tx-left"><span className="mini-tx-dot" style={{ background: '#eab308' }}></span><span className="mini-tx-bar" style={{ width: '60px' }}></span></div>
                                    <span className="mini-tx-val" style={{ width: '30px' }}></span>
                                </div>
                                <div className="floating-mini-badge">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                                </div>
                            </div>
                        </div>

                        <div className="feature-premium-card reveal-on-scroll reveal-delay-200">
                            <div className="fpc-icon-circle fpc-icon-circle--blue">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="18" cy="18" r="3" />
                                    <circle cx="6" cy="6" r="3" />
                                    <path d="M13 6h3a2 2 0 0 1 2 2v7" />
                                    <line x1="6" y1="9" x2="6" y2="21" />
                                </svg>
                            </div>
                            <h3 className="fpc-title">Analyze Patterns</h3>
                            <p className="fpc-desc">Visualize spending trends, category breakdown, and recurring expenses with interactive charts.</p>

                            <div className="fpc-visual-box fpc-visual-box--chart">
                                <div className="mini-bar-chart">
                                    <span className="mini-bar" style={{ height: '20px' }}></span>
                                    <span className="mini-bar mini-bar--tall" style={{ height: '35px' }}></span>
                                    <span className="mini-bar" style={{ height: '25px' }}></span>
                                    <span className="mini-bar mini-bar--tall" style={{ height: '48px' }}></span>
                                    <span className="mini-bar" style={{ height: '30px' }}></span>
                                </div>
                                <svg className="mini-donut-preview" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                                    <circle cx="18" cy="18" r="14" fill="none" stroke="#5BC236" strokeWidth="6" strokeDasharray="60 40" strokeDashoffset="25" />
                                </svg>
                            </div>
                        </div>

                        <div className="feature-premium-card reveal-on-scroll reveal-delay-300">
                            <div className="fpc-icon-circle fpc-icon-circle--purple">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                                </svg>
                            </div>
                            <h3 className="fpc-title">Detect Anomalies</h3>
                            <p className="fpc-desc">Our statistical model identifies transactions that deviate significantly from your normal spending behavior.</p>

                            <div className="fpc-visual-box fpc-visual-box--anomaly">
                                <div className="mini-anomaly-pill">
                                    <div className="map-left">
                                        <span>⚠</span>
                                        <span>Outlier Spike</span>
                                    </div>
                                    <span className="map-score">Z-Score: +2.64</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Dark Section: How Anomaly Detection Works & Final Split CTA */}
            <section className="landing-dark-wrapper" id="how-it-works-section">
                <div className="dark-glow-mesh" aria-hidden="true"></div>
                <div className="dark-dot-grid" aria-hidden="true"></div>

                <div className="landing-container">
                    <h2 className="dark-section-title reveal-on-scroll">How anomaly detection works</h2>

                    <div className="how-it-works-grid">
                        <div className="step-card reveal-on-scroll reveal-delay-100">
                            <div className="step-number-pill">01</div>
                            <h4 className="step-title">Transaction Data</h4>
                            <p className="step-desc">We collect and organize your transaction data by category.</p>
                            <span className="step-arrow-connector">→</span>
                        </div>

                        <div className="step-card reveal-on-scroll reveal-delay-200">
                            <div className="step-number-pill">02</div>
                            <h4 className="step-title">Category Baseline</h4>
                            <p className="step-desc">Calculate the average and standard deviation for each category.</p>
                            <span className="step-arrow-connector">→</span>
                        </div>

                        <div className="step-card reveal-on-scroll reveal-delay-300">
                            <div className="step-number-pill">03</div>
                            <h4 className="step-title">Z-Score Analysis</h4>
                            <p className="step-desc">Each transaction is scored using Z = (x - μ) / σ to measure deviation.</p>
                            <span className="step-arrow-connector">→</span>
                        </div>

                        <div className="step-card reveal-on-scroll reveal-delay-400">
                            <div className="step-number-pill">04</div>
                            <h4 className="step-title">Outlier Detection</h4>
                            <p className="step-desc">Transactions with |Z| ≥ 2 are flagged as unusual expenses.</p>
                        </div>
                    </div>

                    <div className="dark-split-cta reveal-on-scroll" id="pricing-section">
                        <div className="dark-mockup-frame">
                            <div className="dark-mockup-header">
                                <span className="dark-dot dark-dot--red"></span>
                                <span className="dark-dot dark-dot--yellow"></span>
                                <span className="dark-dot dark-dot--green"></span>
                            </div>
                            <div className="dark-mockup-body">
                                <div className="dark-mockup-stats">
                                    <div className="dms-card">
                                        <span className="dms-label">Total Expenses</span>
                                        <div className="dms-val">₹48,650.75</div>
                                    </div>
                                    <div className="dms-card">
                                        <span className="dms-label">Transactions</span>
                                        <div className="dms-val">32</div>
                                    </div>
                                    <div className="dms-card">
                                        <span className="dms-label">Anomalies</span>
                                        <div className="dms-val" style={{ color: '#ef4444' }}>3</div>
                                    </div>
                                </div>
                                <svg className="dark-mockup-chart-svg" viewBox="0 0 260 70" fill="none">
                                    <path d="M0,50 Q30,30 65,45 T130,15 T195,50 T260,20" stroke="#5BC236" strokeWidth="2" fill="none" />
                                    <circle cx="130" cy="15" r="4" fill="#5BC236" />
                                </svg>
                            </div>
                            <div className="dark-mockup-alert">
                                <span className="dma-icon">⚠</span>
                                <span className="dma-text">Anomaly Detected</span>
                                <span className="dma-score">Z-Score: +2.64</span>
                            </div>
                        </div>

                        <div className="dark-cta-content">
                            <span className="dark-cta-tag">Insights that matter. Control that stays with you.</span>
                            <h3 className="dark-cta-title">
                                Ready to <span className="text-accent">understand where your money goes?</span>
                            </h3>
                            <p className="dark-cta-desc">
                                Join hundreds of smart users who trust KharchaSense to manage their finances and detect unusual spending.
                            </p>
                            <button type="button" className="btn-dark-cta" id="btn-dark-cta-explore" onClick={handleDashboardTrigger}>
                                <span>{isAuthenticated ? 'Go to Dashboard' : 'Explore Dashboard'}</span>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </button>
                            <span className="dark-cta-subtext">100% Private • Secure</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Dark Footer */}
            <footer className="landing-footer-dark">
                <div className="landing-container">
                    <div className="footer-top-grid">
                        <div className="footer-brand-col">
                            <a href="#landing" className="footer-logo" onClick={(e) => handleSmoothScroll(e, '#landing')}>
                                <span className="footer-logo-icon">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                    </svg>
                                </span>
                                <span className="footer-logo-text">KharchaSense</span>
                            </a>
                            <p className="footer-tagline">
                                Smart expense intelligence that helps you track, analyze, and detect anomalies in your spending.
                            </p>
                        </div>

                        <div>
                            <h5 className="footer-col-title">Resources</h5>
                            <ul className="footer-links-list">
                                <li>
                                    <a
                                        href="#how-it-works-section"
                                        className="footer-link"
                                        onClick={(e) => handleSmoothScroll(e, '#how-it-works-section')}
                                    >
                                        How It Works
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#features-section"
                                        className="footer-link"
                                        onClick={(e) => handleSmoothScroll(e, '#features-section')}
                                    >
                                        Features
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h5 className="footer-col-title">Connect</h5>
                            <div className="footer-socials">
                                <a
                                    href="https://github.com/Pranjal-sh-git/recurring-expense-anomaly-tracker"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="social-icon-btn"
                                    title="GitHub Repository"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                                    </svg>
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="footer-bottom-bar">
                        <span>© 2026 KharchaSense. All rights reserved.</span>
                        <span className="footer-made-with">Made with <span style={{ color: '#5BC236' }}>♥</span> for smarter spending</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
