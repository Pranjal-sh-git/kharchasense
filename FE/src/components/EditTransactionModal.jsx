import { useCallback, useEffect, useRef, useState } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { useToast } from '../context/ToastContext';

export default function EditTransactionModal() {
    const {
        editingTransaction,
        setEditingTransaction,
        updateTransaction,
        markOffline,
    } = useTransactions();
    const { showToast } = useToast();

    const [id, setId] = useState('');
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState('');
    const [recurring, setRecurring] = useState(false);
    const [error, setError] = useState('');

    const titleRef = useRef(null);
    const amountRef = useRef(null);
    const categoryRef = useRef(null);
    const dateRef = useRef(null);

    const isOpen = Boolean(editingTransaction && editingTransaction.id);

    useEffect(() => {
        if (editingTransaction && editingTransaction.id) {
            setId(editingTransaction.id);
            setTitle(editingTransaction.title || '');
            setAmount(editingTransaction.amount != null ? String(editingTransaction.amount) : '');
            setCategory(editingTransaction.category || '');
            setDate(editingTransaction.date || '');
            setRecurring(Boolean(editingTransaction.recurring));
            setError('');
            document.body.style.overflow = 'hidden';

            const timer = setTimeout(() => {
                if (titleRef.current) {
                    titleRef.current.focus();
                    titleRef.current.select();
                }
            }, 150);
            return () => clearTimeout(timer);
        } else {
            document.body.style.overflow = '';
            setError('');
        }
    }, [editingTransaction]);

    const closeEditModal = useCallback(() => {
        setEditingTransaction(null);
        setError('');
        setId('');
        setTitle('');
        setAmount('');
        setCategory('');
        setDate('');
        setRecurring(false);
    }, [setEditingTransaction]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                closeEditModal();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, closeEditModal]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = title.trim();
        const amountVal = parseFloat(amount);

        if (!trimmedTitle) {
            setError('Please enter a title or merchant name.');
            titleRef.current?.focus();
            return;
        }
        if (isNaN(amountVal) || amountVal <= 0) {
            setError('Please enter a valid positive amount.');
            amountRef.current?.focus();
            return;
        }
        if (!category) {
            setError('Please select an expense category.');
            categoryRef.current?.focus();
            return;
        }
        if (!date) {
            setError('Please select a valid date.');
            dateRef.current?.focus();
            return;
        }

        try {
            await updateTransaction(id, {
                title: trimmedTitle,
                amount: amountVal,
                category,
                date,
                recurring,
            });
            closeEditModal();
            showToast('Transaction updated successfully!', 'success');
        } catch (err) {
            const isConnError =
                err.message &&
                (err.message.includes('Unable to connect') ||
                    err.message.includes('Failed to fetch') ||
                    err.message.includes('NetworkError'));
            if (isConnError) {
                markOffline('Connection lost');
                setError(
                    'Connection lost: Server is offline. Your changes are preserved — please retry once server is back online.'
                );
            } else {
                setError(err.message || 'Failed to update transaction. Please try again.');
            }
        }
    };

    return (
        <div
            className={`edit-modal-backdrop${isOpen ? ' edit-modal--visible' : ''}`}
            id="edit-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    closeEditModal();
                }
            }}
        >
            <div className="edit-modal-container">
                {/* Top Close Button */}
                <button
                    type="button"
                    className="edit-modal-close-btn"
                    id="edit-modal-close-btn"
                    aria-label="Close edit modal"
                    onClick={closeEditModal}
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                {/* Header Section */}
                <div className="edit-modal-header">
                    <div className="edit-brand-badge">
                        <span className="edit-brand-icon">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                        </span>
                        <span>Update Record</span>
                    </div>
                    <h2 className="edit-modal-title" id="edit-modal-title">Edit Transaction</h2>
                    <p className="edit-modal-subtitle">Modify details and update expense records in real-time.</p>
                </div>

                {/* Edit Form */}
                <form id="edit-transaction-form" className="edit-modal-form" noValidate onSubmit={handleSubmit}>
                    <input type="hidden" id="edit-tx-id" name="id" value={id} />

                    <div className="form-group">
                        <label htmlFor="edit-tx-title">Title / Merchant</label>
                        <input
                            ref={titleRef}
                            type="text"
                            id="edit-tx-title"
                            name="title"
                            className="form-control"
                            placeholder="e.g. Netflix Subscription"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="edit-tx-amount">Amount (₹)</label>
                        <input
                            ref={amountRef}
                            type="number"
                            id="edit-tx-amount"
                            name="amount"
                            className="form-control"
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            required
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="edit-tx-category">Category</label>
                        <select
                            ref={categoryRef}
                            id="edit-tx-category"
                            name="category"
                            className="form-control"
                            required
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="" disabled>Select category...</option>
                            <option value="Subscriptions">Subscriptions</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Rent">Rent</option>
                            <option value="Groceries">Groceries</option>
                            <option value="Dining">Dining</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Transport">Transport</option>
                            <option value="Healthcare">Healthcare</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="edit-tx-date">Date</label>
                        <input
                            ref={dateRef}
                            type="date"
                            id="edit-tx-date"
                            name="date"
                            className="form-control"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>

                    <div className="form-group form-group--inline">
                        <input
                            type="checkbox"
                            id="edit-tx-recurring"
                            name="recurring"
                            checked={recurring}
                            onChange={(e) => setRecurring(e.target.checked)}
                        />
                        <label htmlFor="edit-tx-recurring">Recurring Expense</label>
                    </div>

                    {/* Validation message */}
                    <p
                        className="form-error"
                        id="edit-form-error"
                        role="alert"
                        aria-live="polite"
                        style={{ display: error ? 'block' : 'none' }}
                    >
                        {error}
                    </p>

                    {/* Actions buttons */}
                    <div className="edit-modal-actions">
                        <button
                            type="button"
                            className="btn-edit-cancel"
                            id="btn-edit-modal-cancel"
                            onClick={closeEditModal}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn-edit-submit" id="btn-edit-modal-save">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>Save Changes</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
