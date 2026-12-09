import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDate } from '../utils/formatters';

const CATEGORY_EMOJI = {
    Subscriptions: '📺',
    Utilities: '💡',
    Rent: '🏠',
    Groceries: '🛒',
    Dining: '🍽️',
    Shopping: '🛍️',
    Transport: '🚗',
    Healthcare: '💊',
    Other: '📦',
};

export default function RecentTransactionsPanel({ analyzedTransactions, isUnavailable }) {
    const navigate = useNavigate();

    const goToTransactions = () => navigate('/transactions');

    const recent = Array.isArray(analyzedTransactions)
        ? [...analyzedTransactions]
              .sort((a, b) => {
                  const da = a.date ? new Date(a.date).getTime() : 0;
                  const db = b.date ? new Date(b.date).getTime() : 0;
                  return db - da;
              })
              .slice(0, 6)
        : [];

    return (
        <div className="recent-panel">
            <div className="recent-panel-header">
                <h2 className="recent-panel-title">Recent Transactions</h2>
                <button
                    className="btn-circle-action"
                    id="btn-view-recent-more"
                    title="View all recent transactions"
                    onClick={goToTransactions}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                    </svg>
                </button>
            </div>

            <div id="recent-transactions-list">
                {isUnavailable ? (
                    <div className="empty-state empty-state--error" style={{ padding: '1.5rem 1rem' }}>
                        <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                        <p className="empty-state-text" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem' }}>
                            Recent transactions unavailable
                        </p>
                        <p className="empty-state-hint" style={{ fontSize: '0.75rem' }}>
                            Unable to retrieve recent transactions from MongoDB server.
                        </p>
                    </div>
                ) : recent.length === 0 ? (
                    <div className="recent-empty">
                        <div className="recent-empty-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="5" width="20" height="14" rx="2" />
                                <line x1="2" y1="10" x2="22" y2="10" />
                            </svg>
                        </div>
                        <p className="recent-empty-title">No transactions recorded yet</p>
                        <p className="recent-empty-hint">
                            Add your first transaction to start seeing analytics, trends, and anomaly insights.
                        </p>
                    </div>
                ) : (
                    recent.map((tx) => {
                        const emoji = CATEGORY_EMOJI[tx.category] ?? '📦';
                        const isAnomaly = Boolean(tx.isAnomaly);
                        const amtClass = isAnomaly ? 'recent-tx-amount recent-tx-amount--anomaly' : 'recent-tx-amount';
                        const displayAmt = formatCurrency(tx.amount);
                        const displayDate = formatDate(tx.date, 'medium') || tx.date || '--';
                        const typeText = tx.recurring ? 'Recurring' : 'One-off';
                        const anomalyText = isAnomaly ? ' · Anomaly' : '';
                        const metaText = `${tx.category || '--'} · ${typeText}${anomalyText}`;
                        const title = tx.title ? String(tx.title) : 'Untitled';

                        return (
                            <div className="recent-tx-item" key={tx.id || tx._id}>
                                <div className="recent-tx-icon" aria-hidden="true">{emoji}</div>
                                <div className="recent-tx-main">
                                    <div className="recent-tx-top">
                                        <span className="recent-tx-title" title={title}>{title}</span>
                                        <span className={amtClass}>{displayAmt}</span>
                                    </div>
                                    <div className="recent-tx-bottom">
                                        <span className="recent-tx-meta">{metaText}</span>
                                        <span className="recent-tx-date">{displayDate}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="recent-panel-footer">
                <button
                    className="btn-text-action"
                    id="btn-view-all-transactions"
                    title="Go to transactions list"
                    onClick={goToTransactions}
                >
                    <span>View all transactions</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
