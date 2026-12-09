import { formatCurrency } from '../utils/formatters';
import { detectAnomalies } from '../utils/anomaly';

export default function MonthlySummaryCard({ transactions, backendSummary, backendAnomalySummary, isUnavailable }) {
    if (isUnavailable) {
        return (
            <div className="overview-analytics-card" id="overview-summary-card">
                <div className="insight-card-header">
                    <h3 className="insight-card-title">Monthly Summary</h3>
                    <span className="insight-card-desc">Server unavailable</span>
                </div>
                <div className="empty-state empty-state--error" style={{ padding: '1.5rem 1rem' }}>
                    <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                    <p className="empty-state-text" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem' }}>
                        Analytics unavailable
                    </p>
                    <p className="empty-state-hint" style={{ fontSize: '0.75rem' }}>
                        Unable to load monthly spending summary from server.
                    </p>
                </div>
            </div>
        );
    }

    if (!Array.isArray(transactions) || transactions.length === 0) {
        return (
            <div className="overview-analytics-card" id="overview-summary-card">
                <div className="insight-card-header">
                    <h3 className="insight-card-title">Monthly Summary</h3>
                    <span className="insight-card-desc">Key spending statistics this month</span>
                </div>
                <div className="summary-list">
                    <div className="summary-row">
                        <span className="summary-row-label">Highest Expense</span>
                        <span className="summary-row-value">--</span>
                    </div>
                    <div className="summary-row">
                        <span className="summary-row-label">Average Transaction</span>
                        <span className="summary-row-value">₹0.00</span>
                    </div>
                    <div className="summary-row">
                        <span className="summary-row-label">Total Categories</span>
                        <span className="summary-row-value">0</span>
                    </div>
                    <div className="summary-row">
                        <span className="summary-row-label">Anomaly Rate</span>
                        <span className="summary-row-badge" style={{ background: '#f1f4f6', color: 'var(--text-secondary)' }}>
                            0.0%
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    let avgAmount, totalCategoriesCount, anomalyRateStr, anomalyCount;
    let highestExpenseCategory = '--';
    let highestExpenseAmt = '₹0.00';

    const highestTx = [...transactions].sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))[0];
    if (highestTx) {
        highestExpenseCategory = highestTx.category;
        highestExpenseAmt = formatCurrency(highestTx.amount);
    }

    if (backendSummary) {
        avgAmount = Number(backendSummary.averageTransactionSize ?? backendSummary.average ?? 0);
        const categories = new Set(transactions.map((t) => t.category).filter(Boolean));
        totalCategoriesCount = categories.size;

        anomalyCount = backendAnomalySummary?.anomalyCount ?? 0;
        const totalTxs = backendSummary.totalTransactions || transactions.length;
        const anomalyRate = totalTxs > 0 ? (anomalyCount / totalTxs) * 100 : 0;
        anomalyRateStr = `${anomalyRate.toFixed(1)}%`;
    } else {
        const total = transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const count = transactions.length;
        avgAmount = count > 0 ? total / count : 0;

        const categories = new Set(transactions.map((t) => t.category).filter(Boolean));
        totalCategoriesCount = categories.size;

        const analyzed = detectAnomalies(transactions);
        anomalyCount = analyzed.filter((t) => Boolean(t.isAnomaly)).length;
        const anomalyRate = count > 0 ? (anomalyCount / count) * 100 : 0;
        anomalyRateStr = `${anomalyRate.toFixed(1)}%`;
    }

    return (
        <div className="overview-analytics-card" id="overview-summary-card">
            <div className="insight-card-header">
                <h3 className="insight-card-title">Monthly Summary</h3>
                <span className="insight-card-desc">Key spending statistics this month</span>
            </div>
            <div className="summary-list">
                <div className="summary-row">
                    <span className="summary-row-label">Highest Expense</span>
                    <div className="summary-row-value-group">
                        <span className="summary-row-value-sub">{highestExpenseCategory}</span>
                        <span className="summary-row-value">{highestExpenseAmt}</span>
                    </div>
                </div>
                <div className="summary-row">
                    <span className="summary-row-label">Average Transaction</span>
                    <span className="summary-row-value">{formatCurrency(avgAmount)}</span>
                </div>
                <div className="summary-row">
                    <span className="summary-row-label">Total Categories</span>
                    <span className="summary-row-value">{totalCategoriesCount}</span>
                </div>
                <div className="summary-row">
                    <span className="summary-row-label">Anomaly Rate</span>
                    <span
                        className="summary-row-badge"
                        style={{
                            background: anomalyCount > 0 ? '#fdf2f1' : '#eef9ec',
                            color: anomalyCount > 0 ? 'var(--danger)' : '#2b7a15',
                        }}
                    >
                        {anomalyRateStr}
                    </span>
                </div>
            </div>
        </div>
    );
}
