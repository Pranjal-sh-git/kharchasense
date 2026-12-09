import { useMemo, useState } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { useToast } from '../context/ToastContext';
import AddTransactionForm from '../components/AddTransactionForm';
import CsvImportActions from '../components/CsvImportActions';
import TransactionFilters from '../components/TransactionFilters';
import TransactionTable from '../components/TransactionTable';

const INITIAL_FILTERS = {
    search: '',
    category: '',
    type: '',
    status: '',
    sort: 'newest',
};

export default function TransactionsPage() {
    const {
        analyzedTransactions,
        connectionStatus,
        unavailableError,
        setEditingTransaction,
        deleteTransaction,
        markOffline,
    } = useTransactions();
    const { showToast } = useToast();

    const [filters, setFilters] = useState(INITIAL_FILTERS);

    const filteredTransactions = useMemo(() => {
        if (!Array.isArray(analyzedTransactions)) return [];

        const searchLower = filters.search.trim().toLowerCase();

        const result = analyzedTransactions.filter((tx) => {
            if (!tx) return false;

            if (searchLower) {
                const title = String(tx.title || '').toLowerCase();
                const category = String(tx.category || '').toLowerCase();
                if (!title.includes(searchLower) && !category.includes(searchLower)) {
                    return false;
                }
            }

            if (filters.category && tx.category !== filters.category) {
                return false;
            }

            if (filters.type === 'recurring' && !tx.recurring) return false;
            if (filters.type === 'oneoff' && tx.recurring) return false;

            if (filters.status === 'anomaly' && !tx.isAnomaly) return false;
            if (filters.status === 'normal' && tx.isAnomaly) return false;

            return true;
        });

        result.sort((a, b) => {
            const amtA = Number(a.amount) || 0;
            const amtB = Number(b.amount) || 0;
            const dateA = a.date || '';
            const dateB = b.date || '';

            switch (filters.sort) {
                case 'oldest':
                    return dateA.localeCompare(dateB);
                case 'amount-desc':
                    return amtB - amtA;
                case 'amount-asc':
                    return amtA - amtB;
                case 'newest':
                default:
                    return dateB.localeCompare(dateA);
            }
        });

        return result;
    }, [analyzedTransactions, filters]);

    const handleDelete = async (id) => {
        if (!id) return;
        try {
            const removed = await deleteTransaction(id);
            if (removed) {
                showToast('Transaction deleted.', 'info');
            }
        } catch (err) {
            const isConnError =
                err.message &&
                (err.message.includes('Unable to connect') ||
                    err.message.includes('Failed to fetch') ||
                    err.message.includes('NetworkError'));
            if (isConnError) {
                markOffline('Connection lost');
                showToast('Connection lost: Unable to delete transaction while server is offline.', 'error');
            } else {
                showToast(err.message || 'Failed to delete transaction.', 'error');
            }
        }
    };

    const isOfflineInMemory = Boolean(unavailableError && connectionStatus.isInMemory);
    const hardError = unavailableError && !connectionStatus.isInMemory ? unavailableError : null;

    return (
        <section
            id="section-transactions"
            className="page-section page-section--active"
            data-section="transactions"
            aria-label="Transactions"
        >
            <div className="transactions-dashboard-grid">
                {/* Left Column: Transaction Entry Form */}
                <div className="transactions-form-card">
                    <div className="card-header">
                        <h2 className="card-title">Add Transaction</h2>
                        <span className="card-desc">Enter expense details to track and analyze</span>
                    </div>
                    <AddTransactionForm />
                </div>

                {/* Right Column: Filter Toolbar & History Table */}
                <div className="transactions-table-card">
                    <div className="card-header card-header--with-actions">
                        <div className="card-header-info">
                            <h2 className="card-title">Transaction History</h2>
                            <span className="card-desc">Search, filter, and review all recorded expenses</span>
                        </div>
                        <CsvImportActions />
                    </div>

                    <TransactionFilters
                        filters={filters}
                        onChange={setFilters}
                        onReset={() => setFilters(INITIAL_FILTERS)}
                        totalCount={analyzedTransactions.length}
                        filteredCount={filteredTransactions.length}
                    />

                    <TransactionTable
                        transactions={filteredTransactions}
                        isOffline={isOfflineInMemory}
                        errorMessage={hardError}
                        onEdit={(tx) => setEditingTransaction(tx)}
                        onDelete={handleDelete}
                    />
                </div>
            </div>
        </section>
    );
}
