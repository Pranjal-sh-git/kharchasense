import { formatCurrency } from '../utils/formatters';

export default function RecurringComparisonCard({ transactions, backendRecurring, isUnavailable }) {
    if (isUnavailable) {
        return (
            <div className="overview-analytics-card" id="overview-recurring-card">
                <div className="insight-card-header">
                    <h3 className="insight-card-title">Recurring Commitment</h3>
                    <span className="insight-card-desc">Server unavailable</span>
                </div>
                <div className="empty-state empty-state--error" style={{ padding: '1.5rem 1rem' }}>
                    <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                    <p className="empty-state-text" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem' }}>
                        Server connection lost
                    </p>
                    <p className="empty-state-hint" style={{ fontSize: '0.75rem' }}>
                        Cannot calculate recurring commitments while backend is offline.
                    </p>
                </div>
            </div>
        );
    }

    if (!Array.isArray(transactions) || transactions.length === 0) {
        return (
            <div className="overview-analytics-card" id="overview-recurring-card">
                <div className="insight-card-header">
                    <h3 className="insight-card-title">Recurring vs One-off</h3>
                    <span className="insight-card-desc">Proportion of regular scheduled commitments</span>
                </div>
                <div className="segmented-bar-track">
                    <div className="segmented-bar-fill segmented-bar-fill--recurring" style={{ width: '0%' }}></div>
                    <div className="segmented-bar-fill segmented-bar-fill--oneoff" style={{ width: '0%' }}></div>
                </div>
                <div className="segmented-bar-legend">
                    <div className="sbl-item">
                        <span className="sbl-percentage sbl-percentage--recurring">0%</span>
                        <span className="sbl-label">Recurring</span>
                        <span className="sbl-amount">₹0.00</span>
                    </div>
                    <div className="sbl-item sbl-item--right">
                        <span className="sbl-percentage sbl-percentage--oneoff">0%</span>
                        <span className="sbl-label">One-off</span>
                        <span className="sbl-amount">₹0.00</span>
                    </div>
                </div>
            </div>
        );
    }

    let recPct, oneOffPct, recurringSpend, oneOffSpend;

    if (backendRecurring && (backendRecurring.recurring || backendRecurring.recurringSpend !== undefined)) {
        recPct = Number(backendRecurring.recurring?.percentage ?? backendRecurring.recurringPct ?? 0);
        oneOffPct = Number(backendRecurring.nonRecurring?.percentage ?? backendRecurring.oneOffPct ?? 0);
        recurringSpend = Number(backendRecurring.recurring?.total ?? backendRecurring.recurringSpend ?? 0);
        oneOffSpend = Number(backendRecurring.nonRecurring?.total ?? backendRecurring.oneOffSpend ?? 0);
    } else {
        const total = transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const recurringTxs = transactions.filter((t) => Boolean(t.recurring));
        recurringSpend = recurringTxs.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        oneOffSpend = Math.max(0, total - recurringSpend);
        recPct = total > 0 ? (recurringSpend / total) * 100 : 0;
        oneOffPct = total > 0 ? (oneOffSpend / total) * 100 : 0;
    }

    return (
        <div className="overview-analytics-card" id="overview-recurring-card">
            <div className="insight-card-header">
                <h3 className="insight-card-title">Recurring vs One-off</h3>
                <span className="insight-card-desc">Proportion of regular scheduled commitments</span>
            </div>
            <div className="segmented-bar-track">
                <div className="segmented-bar-fill segmented-bar-fill--recurring" style={{ width: `${recPct}%` }}></div>
                <div className="segmented-bar-fill segmented-bar-fill--oneoff" style={{ width: `${oneOffPct}%` }}></div>
            </div>
            <div className="segmented-bar-legend">
                <div className="sbl-item">
                    <span className="sbl-percentage sbl-percentage--recurring">{recPct.toFixed(0)}%</span>
                    <span className="sbl-label">Recurring</span>
                    <span className="sbl-amount">{formatCurrency(recurringSpend)}</span>
                </div>
                <div className="sbl-item sbl-item--right">
                    <span className="sbl-percentage sbl-percentage--oneoff">{oneOffPct.toFixed(0)}%</span>
                    <span className="sbl-label">One-off</span>
                    <span className="sbl-amount">{formatCurrency(oneOffSpend)}</span>
                </div>
            </div>
        </div>
    );
}
