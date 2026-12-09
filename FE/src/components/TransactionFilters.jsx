export default function TransactionFilters({
    filters,
    onChange,
    onReset,
    totalCount,
    filteredCount,
}) {
    let countLabel = 'Showing all transactions';
    if (totalCount === 0) {
        countLabel = 'No transactions recorded';
    } else if (filteredCount === totalCount) {
        countLabel = `Showing all ${totalCount} transaction${totalCount !== 1 ? 's' : ''}`;
    } else {
        countLabel = `Showing ${filteredCount} of ${totalCount} transaction${totalCount !== 1 ? 's' : ''}`;
    }

    return (
        <div id="transaction-filter-container">
            <div className="filter-toolbar">
                <div className="filter-row filter-row--main">
                    <div className="filter-search-wrap">
                        <svg className="filter-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            id="filter-search"
                            className="filter-input"
                            placeholder="Search merchant or title..."
                            aria-label="Search transactions"
                            value={filters.search}
                            onChange={(e) => onChange({ ...filters, search: e.target.value })}
                        />
                    </div>

                    <button
                        type="button"
                        id="filter-reset"
                        className="btn-filter-reset"
                        title="Reset all filters"
                        onClick={onReset}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" />
                            <path d="M3 3v5h5" />
                        </svg>
                        Reset
                    </button>
                </div>

                <div className="filter-row filter-row--selects">
                    <div className="filter-group">
                        <label htmlFor="filter-category" className="filter-label">Category</label>
                        <select
                            id="filter-category"
                            className="filter-select"
                            value={filters.category}
                            onChange={(e) => onChange({ ...filters, category: e.target.value })}
                        >
                            <option value="">All Categories</option>
                            <option value="Subscriptions">Subscriptions</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Rent">Rent</option>
                            <option value="Groceries">Groceries</option>
                            <option value="Dining">Dining</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Transport">Transport</option>
                            <option value="Healthcare">Healthcare</option>
                            <option value="Food">Food</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-type" className="filter-label">Type</label>
                        <select
                            id="filter-type"
                            className="filter-select"
                            value={filters.type}
                            onChange={(e) => onChange({ ...filters, type: e.target.value })}
                        >
                            <option value="">All Types</option>
                            <option value="recurring">Recurring</option>
                            <option value="oneoff">One-off</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-status" className="filter-label">Status</label>
                        <select
                            id="filter-status"
                            className="filter-select"
                            value={filters.status}
                            onChange={(e) => onChange({ ...filters, status: e.target.value })}
                        >
                            <option value="">All Statuses</option>
                            <option value="normal">Normal</option>
                            <option value="anomaly">Anomaly</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-sort" className="filter-label">Sort By</label>
                        <select
                            id="filter-sort"
                            className="filter-select"
                            value={filters.sort}
                            onChange={(e) => onChange({ ...filters, sort: e.target.value })}
                        >
                            <option value="newest">Newest Date</option>
                            <option value="oldest">Oldest Date</option>
                            <option value="amount-desc">Highest Amount</option>
                            <option value="amount-asc">Lowest Amount</option>
                        </select>
                    </div>
                </div>

                <div className="filter-summary">
                    <span id="filter-count-label">{countLabel}</span>
                </div>
            </div>
        </div>
    );
}
