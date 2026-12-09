import { useTransactions } from '../context/TransactionContext';
import { getAnomalySummary } from '../utils/anomaly';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function AnomalyInsightsPage() {
    const {
        dateFilteredTransactions,
        analyzedTransactions,
        backendData,
        unavailableError,
    } = useTransactions();

    const isUnavailable = Boolean(unavailableError);

    let summary;
    if (backendData && (backendData.anomalySummary || backendData.anomalies)) {
        const rawSummary = backendData.anomalySummary || {};
        const anomalyList = backendData.anomalies?.anomalies || rawSummary.anomalies || [];
        const examinedCount =
            rawSummary.examinedCount ??
            rawSummary.totalTransactions ??
            (Array.isArray(dateFilteredTransactions) ? dateFilteredTransactions.length : 0);
        const anomCount = rawSummary.anomalyCount ?? anomalyList.length;
        const rate = rawSummary.anomalyRate ?? (examinedCount > 0 ? (anomCount / examinedCount) * 100 : 0);

        summary = {
            anomalyCount: anomCount,
            totalTransactions: examinedCount,
            anomalyRate: rate,
            anomaliesByCategory: rawSummary.anomaliesByCategory || rawSummary.byCategory || {},
            anomalies: anomalyList,
        };
    } else {
        summary = getAnomalySummary(Array.isArray(analyzedTransactions) ? analyzedTransactions : []);
    }

    const categoriesAffected = Object.keys(summary.anomaliesByCategory || {}).length;
    const rateStr = Number(summary.anomalyRate || 0).toFixed(2);
    const hasAnomalies = summary.anomalyCount > 0;

    const heroBadgeClass = hasAnomalies
        ? 'anomaly-hero-badge anomaly-hero-badge--alert'
        : 'anomaly-hero-badge anomaly-hero-badge--good';
    const heroBadgeText = hasAnomalies
        ? `${summary.anomalyCount} Outlier${summary.anomalyCount !== 1 ? 's' : ''} Flagged`
        : 'All Normal';
    const heroDotColor = hasAnomalies ? '#d95b52' : '#5BC236';

    const iconClass = hasAnomalies ? 'asc-icon-wrap asc-icon-wrap--danger' : 'asc-icon-wrap asc-icon-wrap--good';
    const valClass = hasAnomalies ? 'asc-value asc-value--danger' : 'asc-value asc-value--good';

    const sortedAnomalies = [...(summary.anomalies || [])].sort(
        (a, b) => Math.abs(b.zScore) - Math.abs(a.zScore)
    );

    return (
        <section
            id="section-anomaly-insights"
            className="page-section page-section--active"
            data-section="anomaly-insights"
            aria-label="Anomaly Insights"
        >
            {/* Anomaly stat cards */}
            <div className="anomaly-stats-grid" id="anomaly-stat-cards">
                {isUnavailable ? (
                    <>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Anomalies Detected</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Anomaly Rate</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Categories Affected</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                    </>
                ) : (
                    <>
                        <div className="anomaly-hero-card">
                            <div className={`anomaly-hero-icon${hasAnomalies ? ' anomaly-hero-icon--alert' : ''}`} aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                                </svg>
                            </div>
                            <div className="anomaly-hero-text">
                                <h2 className="anomaly-hero-title">Expense Intelligence</h2>
                                <p className="anomaly-hero-desc">
                                    {hasAnomalies
                                        ? `Found ${summary.anomalyCount} transaction${summary.anomalyCount !== 1 ? 's' : ''} deviating significantly from category spending baselines.`
                                        : 'Continuous statistical analysis across all recorded categories. No abnormal outliers detected.'}
                                </p>
                            </div>
                            <div className={heroBadgeClass}>
                                <span className="status-pulse-dot" style={{ background: heroDotColor }}></span>
                                <span>{heroBadgeText}</span>
                            </div>
                        </div>

                        <div className="anomaly-stats-row">
                            <div className="anomaly-stat-card">
                                <div className="asc-top">
                                    <span className={iconClass}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                            <line x1="12" y1="9" x2="12" y2="13" />
                                            <line x1="12" y1="17" x2="12.01" y2="17" />
                                        </svg>
                                    </span>
                                    <span className="asc-label">Anomalies Detected</span>
                                </div>
                                <div className={valClass}>{summary.anomalyCount}</div>
                                <div className="asc-sub">
                                    of {summary.totalTransactions} transaction{summary.totalTransactions !== 1 ? 's' : ''}
                                </div>
                            </div>

                            <div className="anomaly-stat-card">
                                <div className="asc-top">
                                    <span className={iconClass}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" />
                                            <path d="M12 6v6l4 2" />
                                        </svg>
                                    </span>
                                    <span className="asc-label">Anomaly Rate</span>
                                </div>
                                <div className={valClass}>{rateStr}%</div>
                                <div className="asc-sub">of all recorded expenses</div>
                            </div>

                            <div className="anomaly-stat-card">
                                <div className="asc-top">
                                    <span className={iconClass}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                                            <line x1="7" y1="7" x2="7.01" y2="7" />
                                        </svg>
                                    </span>
                                    <span className="asc-label">Categories Affected</span>
                                </div>
                                <div className={valClass}>{categoriesAffected}</div>
                                <div className="asc-sub">
                                    spending {categoriesAffected === 1 ? 'category' : 'categories'} with outliers
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Flagged transaction list */}
            <div className="analytics-section-card" id="anomaly-list">
                {isUnavailable ? (
                    <div className="empty-state empty-state--error" style={{ padding: '2.25rem 1rem' }}>
                        <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                        <p className="empty-state-text" style={{ color: 'var(--danger)', fontWeight: 600 }}>
                            Anomaly Insights Unavailable
                        </p>
                        <p className="empty-state-hint">
                            Unable to connect to the backend anomaly detection engine. Please check that the server is running on port 5000.
                        </p>
                    </div>
                ) : summary.anomalyCount === 0 ? (
                    <div className="anomaly-empty-state">
                        <div className="anomaly-empty-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="#5BC236" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                        </div>
                        <h3 className="anomaly-empty-title">Everything looks normal</h3>
                        <p className="anomaly-empty-desc">
                            No unusual spending patterns were detected across your expense categories. The anomaly detection engine automatically computes Z-Scores (threshold ≥ 2.0σ) to flag outliers when new entries are recorded.
                        </p>
                        <span className="anomaly-empty-badge">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="13" height="13" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                                <path d="M9 12l2 2 4-4" />
                            </svg>
                            All spending patterns within normal range
                        </span>
                    </div>
                ) : (
                    <>
                        <div className="anomaly-list-header">
                            <div>
                                <h3 className="chart-card-title">
                                    {sortedAnomalies.length} Flagged Transaction{sortedAnomalies.length !== 1 ? 's' : ''}
                                </h3>
                                <span className="chart-card-desc">
                                    Ranked by statistical deviation from category baseline
                                </span>
                            </div>
                            <span
                                className="atc-zscore-badge"
                                style={{
                                    background: '#fdf2f1',
                                    color: 'var(--danger)',
                                    border: '1px solid rgba(217,91,82,0.14)',
                                }}
                            >
                                ⚠ {sortedAnomalies.length} Outlier{sortedAnomalies.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <div className="anomaly-cards-grid">
                            {sortedAnomalies.map((tx, idx) => {
                                const displayDate = formatDate(tx.date, 'medium') || tx.date || '--';
                                const zVal = Number(tx.zScore || 0);
                                const zStr = (zVal > 0 ? '+' : '') + zVal.toFixed(2);
                                const title = tx.title || 'Untitled';
                                const category = tx.category || '--';
                                const avgAmt = formatCurrency(tx.categoryMean || 0);

                                return (
                                    <div
                                        className="anomaly-tx-card"
                                        style={{ animationDelay: `${idx * 0.05}s` }}
                                        key={tx.id || tx._id}
                                    >
                                        <div className="atc-left">
                                            <div className="atc-icon-badge" aria-hidden="true">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                                    <line x1="12" y1="9" x2="12" y2="13" />
                                                    <line x1="12" y1="17" x2="12.01" y2="17" />
                                                </svg>
                                            </div>
                                            <div className="atc-info">
                                                <div className="atc-title-row">
                                                    <span className="atc-title">{title}</span>
                                                    <span className="badge badge-anomaly">⚠ Outlier</span>
                                                </div>
                                                <div className="atc-meta">
                                                    {category} · {displayDate} · Category Avg: {avgAmt}
                                                </div>
                                                {tx.anomalyReason ? (
                                                    <p className="atc-explanation">{tx.anomalyReason}</p>
                                                ) : (
                                                    <p className="atc-explanation">
                                                        {formatCurrency(tx.amount)} is statistically unusual compared to the {category} category average of {avgAmt}.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="atc-right">
                                            <span className="atc-amount">{formatCurrency(tx.amount)}</span>
                                            <span className="atc-zscore-badge" title="Statistical standard deviation score">
                                                Z-Score: {zStr}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {/* How it works panel */}
            <div id="anomaly-how-it-works">
                <div className="how-it-works-card">
                    <div className="hiw-header">
                        <div className="hiw-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="16" x2="12" y2="12" />
                                <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="chart-card-title">How Anomaly Detection Works</h3>
                            <span className="chart-card-desc">Transparent statistical outlier model (Z-Score ≥ 2.0σ)</span>
                        </div>
                    </div>
                    <div className="hiw-grid">
                        <div className="hiw-step-card">
                            <span className="hiw-step-num">1</span>
                            <h4 className="hiw-step-title">Category Grouping</h4>
                            <p className="hiw-step-desc">Transactions are grouped by category to evaluate peer spending patterns within a shared context.</p>
                        </div>
                        <div className="hiw-step-card">
                            <span className="hiw-step-num">2</span>
                            <h4 className="hiw-step-title">Mean Calculation</h4>
                            <p className="hiw-step-desc">The average spend (μ) is calculated per category using all transactions in that group.</p>
                        </div>
                        <div className="hiw-step-card">
                            <span className="hiw-step-num">3</span>
                            <h4 className="hiw-step-title">Std. Deviation</h4>
                            <p className="hiw-step-desc">Standard deviation (σ) is computed to measure how spread out the spending values are within each category.</p>
                        </div>
                        <div className="hiw-step-card">
                            <span className="hiw-step-num">4</span>
                            <h4 className="hiw-step-title">Z-Score Formula</h4>
                            <p className="hiw-step-desc">Z = (x − μ) / σ calculates how many standard deviations a specific amount sits from the category normal.</p>
                        </div>
                        <div className="hiw-step-card">
                            <span className="hiw-step-num">5</span>
                            <h4 className="hiw-step-title">Outlier Flagging</h4>
                            <p className="hiw-step-desc">Transactions where |Z| ≥ 2.0 are flagged as anomalies with contextual statistical explanations.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
