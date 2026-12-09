import { formatCurrency, formatDate } from '../utils/formatters';

export default function TransactionTable({
    transactions,
    isOffline,
    errorMessage,
    onEdit,
    onDelete,
}) {
    const showOfflineBanner = Boolean(isOffline && Array.isArray(transactions) && transactions.length > 0);
    const showTableError = Boolean(!isOffline && errorMessage);

    return (
        <div id="transaction-table-container">
            {showOfflineBanner && (
                <div id="table-offline-banner" className="table-offline-banner" style={{ display: 'flex' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <div className="tob-text">
                        <strong>Backend Connection Lost (In-Memory View)</strong>
                        <span>
                            Showing {transactions.length} previously loaded records from memory. These records are not verified with MongoDB. Reconnect the server to resume live synchronization.
                        </span>
                    </div>
                </div>
            )}

            <div className="table-responsive">
                <table className="transaction-table" id="transaction-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Title / Merchant</th>
                            <th>Category</th>
                            <th>Amount</th>
                            <th>Type</th>
                            <th>Status</th>
                            <th className="tx-actions-header">Action</th>
                        </tr>
                    </thead>
                    <tbody id="transaction-table-body">
                        {showTableError ? (
                            <tr className="empty-state-row">
                                <td colSpan={7} className="empty-state-cell">
                                    <div className="empty-state empty-state--error">
                                        <span className="empty-state-icon" aria-hidden="true">⚠️</span>
                                        <p className="empty-state-text" style={{ fontWeight: 600, color: '#ef4444' }}>
                                            Unable to sync with server
                                        </p>
                                        <p className="empty-state-hint">
                                            {errorMessage || 'Database connection error. Please ensure the backend server is running and reload to retry.'}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : !Array.isArray(transactions) || transactions.length === 0 ? (
                            <tr className="empty-state-row">
                                <td colSpan={7} className="empty-state-cell">
                                    <div className="empty-state">
                                        <span className="empty-state-icon" aria-hidden="true">💸</span>
                                        <p className="empty-state-text">No transactions match your criteria.</p>
                                        <p className="empty-state-hint">
                                            Add a new transaction or reset your filter settings.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            transactions.map((tx) => {
                                const displayDate = formatDate(tx.date, 'medium');
                                const displayAmt = formatCurrency(tx.amount);
                                const isAnomaly = Boolean(tx.isAnomaly);
                                const rowClass = isAnomaly ? 'tx-row row-anomaly' : 'tx-row';
                                const safeTitle = tx.title || '--';
                                const safeCategory = tx.category || 'Other';

                                return (
                                    <tr className={rowClass} data-id={tx.id} key={tx.id}>
                                        <td className="tx-date">{displayDate || tx.date || '--'}</td>
                                        <td className="tx-title" title={safeTitle}>{safeTitle}</td>
                                        <td className="tx-category-cell">
                                            <span className="badge badge-category">{safeCategory}</span>
                                        </td>
                                        <td className="tx-amount">{displayAmt}</td>
                                        <td>
                                            {tx.recurring ? (
                                                <span className="badge badge-recurring">
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11" aria-hidden="true">
                                                        <path d="M23 4v6h-6" />
                                                        <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
                                                    </svg>{' '}
                                                    Recurring
                                                </span>
                                            ) : (
                                                <span className="badge badge-oneoff">One-off</span>
                                            )}
                                        </td>
                                        <td className="tx-status-cell">
                                            {isAnomaly ? (
                                                <span className="badge badge-anomaly">⚠ Anomaly</span>
                                            ) : (
                                                <span className="badge badge-normal">Normal</span>
                                            )}
                                        </td>
                                        <td className="tx-actions">
                                            <div className="tx-actions-btns">
                                                <button
                                                    type="button"
                                                    className="btn-edit"
                                                    data-id={tx.id}
                                                    title="Edit transaction"
                                                    aria-label="Edit transaction"
                                                    onClick={() => onEdit(tx)}
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13" aria-hidden="true">
                                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-delete"
                                                    data-id={tx.id}
                                                    title="Delete transaction"
                                                    aria-label="Delete transaction"
                                                    onClick={() => onDelete(tx.id)}
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13" aria-hidden="true">
                                                        <polyline points="3 6 5 6 21 6" />
                                                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
