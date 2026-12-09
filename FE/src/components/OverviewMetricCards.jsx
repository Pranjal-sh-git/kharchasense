import { formatCurrency } from '../utils/formatters';
import { getPreviousPeriodMetrics } from '../utils/dashboardComparisons';
import { useTransactions } from '../context/TransactionContext';
import { useDateRange } from '../context/DateRangeContext';

export default function OverviewMetricCards({
    totalExpenses,
    totalTransactions,
    anomaliesDetected,
    highestCategory,
    recurringTotal,
    recurringCount,
    transactions,
    isUnavailable,
    isLoading,
}) {
    const { rawTransactions } = useTransactions();
    const { dateRange } = useDateRange();

    if (isUnavailable) {
        return (
            <div className={`metrics-grid${isLoading ? ' metrics-grid--loading' : ''}`}>
                <div className="metric-card" id="total-expenses-card">
                    <div className="metric-card-top">
                        <span className="metric-icon-wrap metric-icon-wrap--green" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="7" width="20" height="14" rx="2" />
                                <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
                            </svg>
                        </span>
                        <span className="metric-label">Total Expenses</span>
                    </div>
                    <div className="metric-value" id="total-expenses-value">--</div>
                    <div className="metric-comparison">
                        <span className="comp-badge comp-badge--danger">Offline</span>
                        <span className="comp-text">server disconnected</span>
                    </div>
                </div>

                <div className="metric-card" id="total-transactions-card">
                    <div className="metric-card-top">
                        <span className="metric-icon-wrap metric-icon-wrap--neutral" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                        </span>
                        <span className="metric-label">Total Transactions</span>
                    </div>
                    <div className="metric-value" id="total-transactions-value">--</div>
                    <div className="metric-comparison">
                        <span className="comp-badge comp-badge--danger">Offline</span>
                        <span className="comp-text">server disconnected</span>
                    </div>
                </div>

                <div className="metric-card" id="anomalies-detected-card">
                    <div className="metric-card-top">
                        <span className="metric-icon-wrap metric-icon-wrap--danger" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                <line x1="12" y1="9" x2="12" y2="13" />
                                <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                        </span>
                        <span className="metric-label">Anomalies Detected</span>
                    </div>
                    <div className="metric-value" id="anomalies-value">--</div>
                    <div className="metric-comparison">
                        <span className="comp-badge comp-badge--neutral">0</span>
                        <span className="comp-text">vs last month</span>
                    </div>
                </div>

                <div className="metric-card" id="highest-spending-card">
                    <div className="metric-card-top">
                        <span className="metric-icon-wrap metric-icon-wrap--purple" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 6v6l4 2" />
                            </svg>
                        </span>
                        <span className="metric-label">Top Category</span>
                    </div>
                    <div className="metric-value metric-value--sm" id="highest-category-value">--</div>
                    <div className="metric-comparison">
                        <span className="comp-text comp-text--accent">Data unavailable</span>
                    </div>
                </div>

                <div className="metric-card" id="recurring-count-card">
                    <div className="metric-card-top">
                        <span className="metric-icon-wrap metric-icon-wrap--green" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="23 4 23 10 17 10" />
                                <polyline points="1 20 1 14 7 14" />
                                <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                            </svg>
                        </span>
                        <span className="metric-label">Recurring Expenses</span>
                    </div>
                    <div className="metric-value" id="recurring-count-value">--</div>
                    <div className="metric-comparison">
                        <span className="comp-badge comp-badge--danger">Offline</span>
                        <span className="comp-text">server disconnected</span>
                    </div>
                </div>
            </div>
        );
    }

    const { expBadge, txBadge, anomBadge, comparisonLabel } = getPreviousPeriodMetrics(
        transactions,
        rawTransactions,
        dateRange
    );

    const anomCountNum = Number(anomaliesDetected) || 0;

    // Category share percentage
    const totalSum = transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    let topCategoryShareText = '0% of total expenses';
    if (totalSum > 0 && highestCategory && highestCategory !== '--') {
        const catTotal = transactions
            .filter((t) => t.category === highestCategory)
            .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const pct = (catTotal / totalSum) * 100;
        topCategoryShareText = `${pct.toFixed(0)}% of total expenses`;
    }

    return (
        <div className={`metrics-grid${isLoading ? ' metrics-grid--loading' : ''}`}>
            {/* Total Expenses */}
            <div className="metric-card" id="total-expenses-card">
                <div className="metric-card-top">
                    <span className="metric-icon-wrap metric-icon-wrap--green" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="7" width="20" height="14" rx="2" />
                            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
                        </svg>
                    </span>
                    <span className="metric-label">Total Expenses</span>
                </div>
                <div className="metric-value" id="total-expenses-value">{totalExpenses}</div>
                <div className="metric-comparison">
                    <span className={`comp-badge ${expBadge.cls}`}>{expBadge.text}</span>
                    <span className="comp-text">{comparisonLabel}</span>
                </div>
            </div>

            {/* Total Transactions */}
            <div className="metric-card" id="total-transactions-card">
                <div className="metric-card-top">
                    <span className="metric-icon-wrap metric-icon-wrap--neutral" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                    </span>
                    <span className="metric-label">Total Transactions</span>
                </div>
                <div className="metric-value" id="total-transactions-value">{totalTransactions}</div>
                <div className="metric-comparison">
                    <span className={`comp-badge ${txBadge.cls}`}>{txBadge.text}</span>
                    <span className="comp-text">{comparisonLabel}</span>
                </div>
            </div>

            {/* Anomalies Detected */}
            <div className={`metric-card${anomCountNum > 0 ? ' metric-card--alert' : ''}`} id="anomalies-detected-card">
                <div className="metric-card-top">
                    <span className="metric-icon-wrap metric-icon-wrap--danger" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                    </span>
                    <span className="metric-label">Anomalies Detected</span>
                </div>
                <div className={`metric-value${anomCountNum > 0 ? ' metric-value--danger' : ''}`} id="anomalies-value">
                    {anomaliesDetected}
                </div>
                <div className="metric-comparison">
                    <span className={`comp-badge ${anomBadge.cls}`}>{anomBadge.text}</span>
                    <span className="comp-text">{comparisonLabel}</span>
                </div>
            </div>

            {/* Top Category */}
            <div className="metric-card" id="highest-spending-card">
                <div className="metric-card-top">
                    <span className="metric-icon-wrap metric-icon-wrap--purple" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                        </svg>
                    </span>
                    <span className="metric-label">Top Category</span>
                </div>
                <div className="metric-value metric-value--sm" id="highest-category-value">{highestCategory}</div>
                <div className="metric-comparison">
                    <span className="comp-text comp-text--accent">{topCategoryShareText}</span>
                </div>
            </div>

            {/* Recurring Expenses */}
            <div className="metric-card" id="recurring-count-card">
                <div className="metric-card-top">
                    <span className="metric-icon-wrap metric-icon-wrap--green" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="23 4 23 10 17 10" />
                            <polyline points="1 20 1 14 7 14" />
                            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                        </svg>
                    </span>
                    <span className="metric-label">Recurring Expenses</span>
                </div>
                <div className="metric-value" id="recurring-count-value">{formatCurrency(recurringTotal)}</div>
                <div className="metric-comparison">
                    <span className="comp-badge comp-badge--neutral">{recurringCount > 0 ? `↑ ${recurringCount}` : '0'}</span>
                    <span className="comp-text">recurring entries</span>
                </div>
            </div>
        </div>
    );
}
