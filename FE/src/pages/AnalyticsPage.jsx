import { useTransactions } from '../context/TransactionContext';
import { formatCurrency } from '../utils/formatters';
import {
    calculateTotalExpenses,
    calculateTotalTransactions,
    calculateCategoryTotals,
    getHighestSpendingCategory,
} from '../utils/analytics';
import DailySpendingChart from '../components/DailySpendingChart';
import CategoryBreakdownChart from '../components/CategoryBreakdownChart';
import { CHART_PALETTE } from '../constants/chartPalette';

export default function AnalyticsPage() {
    const {
        dateFilteredTransactions,
        backendData,
        connectionStatus,
        unavailableError,
    } = useTransactions();

    const isUnavailable = Boolean(unavailableError);
    const chartUnavailableMsg = connectionStatus.isInMemory
        ? 'Server connection lost. Charts cannot be generated from live MongoDB data.'
        : 'Unable to connect to backend server. Verify server is running on port 5000.';

    let total, count, avgAmount, topCat, catTotals;
    let recurringSpend, recurringCount, oneOffSpend, recurringPct;

    if (backendData && backendData.summary) {
        const sum = backendData.summary;
        total = Number(sum.totalExpenses ?? sum.totalSpending ?? 0);
        count = Number(sum.totalTransactions ?? sum.transactionCount ?? 0);
        avgAmount = Number(sum.averageTransactionSize ?? sum.average ?? (count > 0 ? total / count : 0));
        topCat = sum.topCategory || (sum.highestSpendingCategory ? { category: sum.highestSpendingCategory, amount: 0 } : null);

        const rec = backendData.recurring;
        recurringSpend = Number(rec?.recurring?.total ?? rec?.recurringSpend ?? 0);
        recurringCount = Number(rec?.recurring?.count ?? rec?.recurringCount ?? 0);
        oneOffSpend = Number(rec?.nonRecurring?.total ?? rec?.oneOffSpend ?? Math.max(0, total - recurringSpend));
        recurringPct = Number(rec?.recurring?.percentage ?? (total > 0 ? (recurringSpend / total) * 100 : 0));

        catTotals = backendData.categories?.totals || calculateCategoryTotals(dateFilteredTransactions);
    } else {
        total = calculateTotalExpenses(dateFilteredTransactions);
        count = calculateTotalTransactions(dateFilteredTransactions);
        avgAmount = count > 0 ? total / count : 0;
        topCat = getHighestSpendingCategory(dateFilteredTransactions);
        catTotals = calculateCategoryTotals(dateFilteredTransactions);

        const recurringTxs = dateFilteredTransactions.filter((t) => Boolean(t.recurring));
        recurringSpend = recurringTxs.reduce((s, t) => s + (Number(t.amount) || 0), 0);
        recurringCount = recurringTxs.length;
        oneOffSpend = Math.max(0, total - recurringSpend);
        recurringPct = total > 0 ? (recurringSpend / total) * 100 : 0;
    }

    const oneOffCount = Math.max(0, count - recurringCount);
    const oneOffPct = total > 0 ? (oneOffSpend / total) * 100 : 0;
    const recPctStr = recurringPct.toFixed(1);
    const oofPctStr = oneOffPct.toFixed(1);

    const topCatName = topCat ? topCat.category : '--';
    const topCatAmt = topCat && topCat.amount ? formatCurrency(topCat.amount) : '';

    const categoryEntries = Object.entries(catTotals || {}).sort((a, b) => b[1] - a[1]);

    return (
        <section
            id="section-analytics"
            className="page-section page-section--active"
            data-section="analytics"
            aria-label="Analytics dashboard"
        >
            {/* Summary metric cards */}
            <div className="analytics-metrics-grid" id="analytics-summary-cards">
                {isUnavailable ? (
                    <>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Total Spend</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Avg Transaction</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Top Category</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                        <div className="metric-card"><div className="metric-card-top"><span className="metric-label">Recurring Spend</span></div><div className="metric-value">--</div><div className="metric-comparison"><span className="comp-badge comp-badge--danger">Offline</span></div></div>
                    </>
                ) : (
                    <>
                        <div className="analytics-metric-card">
                            <div className="amc-top">
                                <span className="amc-icon amc-icon--green">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="12" y1="1" x2="12" y2="23" />
                                        <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                                    </svg>
                                </span>
                                <span className="amc-label">Total Spending</span>
                            </div>
                            <div className="amc-value amc-value--green">{formatCurrency(total)}</div>
                            <div className="amc-sub">{count} transaction{count !== 1 ? 's' : ''} recorded</div>
                        </div>

                        <div className="analytics-metric-card">
                            <div className="amc-top">
                                <span className="amc-icon amc-icon--blue">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                                    </svg>
                                </span>
                                <span className="amc-label">Average Transaction</span>
                            </div>
                            <div className="amc-value">{formatCurrency(avgAmount)}</div>
                            <div className="amc-sub">Per recorded entry</div>
                        </div>

                        <div className="analytics-metric-card">
                            <div className="amc-top">
                                <span className="amc-icon amc-icon--purple">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                </span>
                                <span className="amc-label">Top Category</span>
                            </div>
                            <div className="amc-value amc-value--sm">{topCatName}</div>
                            <div className="amc-sub">{topCatAmt ? `${topCatAmt} total spend` : 'No data yet'}</div>
                        </div>

                        <div className="analytics-metric-card">
                            <div className="amc-top">
                                <span className="amc-icon amc-icon--green">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="23 4 23 10 17 10" />
                                        <polyline points="1 20 1 14 7 14" />
                                        <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                                    </svg>
                                </span>
                                <span className="amc-label">Recurring Spend</span>
                            </div>
                            <div className="amc-value amc-value--green">{formatCurrency(recurringSpend)}</div>
                            <div className="amc-sub">{recurringCount} recurring entr{recurringCount !== 1 ? 'ies' : 'y'}</div>
                        </div>
                    </>
                )}
            </div>

            {/* Charts row */}
            <div className="analytics-charts-grid">
                <div className="chart-card chart-card--wide">
                    <div className="chart-card-header">
                        <h2 className="chart-card-title">Daily Spending Trend</h2>
                        <span className="chart-card-desc">Spending activity over time</span>
                    </div>
                    <div id="analytics-daily-chart" className="chart-body">
                        <DailySpendingChart
                            canvasId="analytics-daily-chart-canvas"
                            data={backendData?.trends || dateFilteredTransactions}
                            unavailableMessage={isUnavailable ? chartUnavailableMsg : null}
                        />
                    </div>
                </div>

                <div className="chart-card">
                    <div className="chart-card-header">
                        <h2 className="chart-card-title">Spending by Category</h2>
                        <span className="chart-card-desc">Horizontal category comparison</span>
                    </div>
                    <div id="analytics-category-chart" className="chart-body">
                        <CategoryBreakdownChart
                            canvasId="analytics-category-chart-canvas"
                            data={backendData?.categories || dateFilteredTransactions}
                            type="bar"
                            unavailableMessage={isUnavailable ? chartUnavailableMsg : null}
                        />
                    </div>
                </div>
            </div>

            {/* Recurring vs One-off bar */}
            <div className="analytics-section-card" id="analytics-recurring-bar">
                {isUnavailable ? (
                    <div className="empty-state empty-state--error" style={{ padding: '1.25rem 1rem' }}>
                        <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                        <p className="empty-state-text" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem' }}>
                            Recurring analytics unavailable
                        </p>
                        <p className="empty-state-hint" style={{ fontSize: '0.75rem' }}>
                            Cannot calculate commitment breakdown while server is offline.
                        </p>
                    </div>
                ) : (
                    <div className="recurring-bar-wrap">
                        <div className="recurring-bar-header">
                            <div>
                                <h3 className="chart-card-title">Recurring vs One-off Spending</h3>
                                <span className="chart-card-desc">Proportion of regular scheduled commitments</span>
                            </div>
                            <span className="recurring-bar-hint">
                                {count === 0 ? '0 transactions' : `${recurringCount} recurring · ${oneOffCount} one-off`}
                            </span>
                        </div>
                        <div className="recurring-bar-track" title={`Recurring: ${recPctStr}% | One-off: ${oofPctStr}%`}>
                            <div
                                className="recurring-bar-fill recurring-bar-fill--recurring"
                                style={{ width: `${recPctStr}%` }}
                                title={`Recurring: ${formatCurrency(recurringSpend)} (${recPctStr}%)`}
                            ></div>
                            <div
                                className="recurring-bar-fill recurring-bar-fill--oneoff"
                                style={{ width: `${oofPctStr}%` }}
                                title={`One-off: ${formatCurrency(oneOffSpend)} (${oofPctStr}%)`}
                            ></div>
                        </div>
                        <div className="recurring-bar-legend">
                            <div className="rbl-item">
                                <span className="rbl-dot rbl-dot--recurring"></span>
                                <span className="rbl-label">Recurring</span>
                                <span className="rbl-val">{formatCurrency(recurringSpend)} ({recPctStr}%)</span>
                            </div>
                            <div className="rbl-item">
                                <span className="rbl-dot rbl-dot--oneoff"></span>
                                <span className="rbl-label">One-off</span>
                                <span className="rbl-val">{formatCurrency(oneOffSpend)} ({oofPctStr}%)</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Category insights table */}
            <div className="analytics-section-card analytics-section-card--table">
                <div className="analytics-table-header">
                    <h2 className="chart-card-title">Category Insights</h2>
                    <span className="chart-card-desc">Sorted by highest total spend</span>
                </div>
                <div id="analytics-category-table">
                    {isUnavailable ? (
                        <div className="empty-state empty-state--error" style={{ padding: '1.5rem 1rem' }}>
                            <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                            <p className="empty-state-text" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem' }}>
                                Category breakdown unavailable
                            </p>
                            <p className="empty-state-hint" style={{ fontSize: '0.75rem' }}>
                                Failed to fetch category statistics from backend server.
                            </p>
                        </div>
                    ) : categoryEntries.length === 0 ? (
                        <div className="analytics-table-empty">
                            <div className="analytics-table-empty-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="20" x2="18" y2="10" />
                                    <line x1="12" y1="20" x2="12" y2="4" />
                                    <line x1="6" y1="20" x2="6" y2="14" />
                                </svg>
                            </div>
                            <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                                No category data yet
                            </p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Add transactions to see category distribution and budget shares.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="analytics-cat-table">
                                <thead>
                                    <tr>
                                        <th className="act-rank">#</th>
                                        <th>Category</th>
                                        <th>Total Spend</th>
                                        <th>Share of Budget</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categoryEntries.map(([cat, catTotal], idx) => {
                                        const pct = total > 0 ? ((catTotal / total) * 100).toFixed(1) : '0.0';
                                        const barWidth = total > 0 ? Math.round((catTotal / total) * 100) : 0;
                                        const color = CHART_PALETTE[idx % CHART_PALETTE.length];
                                        const isTop = idx === 0;

                                        return (
                                            <tr className={isTop ? 'act-row act-row--top' : 'act-row'} key={cat}>
                                                <td className="act-rank">
                                                    <span className={`act-rank-badge${isTop ? ' act-rank-badge--top' : ''}`}>
                                                        {idx + 1}
                                                    </span>
                                                </td>
                                                <td className="act-name">
                                                    <span className="act-dot" style={{ background: color }}></span>
                                                    <span>{cat}</span>
                                                    {isTop && <span className="act-top-pill">Top</span>}
                                                </td>
                                                <td className="act-amount">{formatCurrency(catTotal)}</td>
                                                <td className="act-pct-cell">
                                                    <div className="act-pct-bar-wrap">
                                                        <div
                                                            className="act-pct-bar"
                                                            style={{ width: `${barWidth}%`, background: color }}
                                                        ></div>
                                                    </div>
                                                    <span className="act-pct-label">{pct}%</span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
