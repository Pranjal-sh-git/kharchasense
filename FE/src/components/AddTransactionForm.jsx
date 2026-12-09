import { useEffect, useRef, useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

export default function AddTransactionForm() {
    const { addTransaction, markOffline } = useTransactions();

    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState('');
    const [recurring, setRecurring] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const successTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (successTimerRef.current) {
                clearTimeout(successTimerRef.current);
            }
        };
    }, []);

    const showError = (msg) => {
        if (successTimerRef.current) {
            clearTimeout(successTimerRef.current);
            successTimerRef.current = null;
        }
        setSuccess('');
        setError(msg);
    };

    const showSuccess = (msg) => {
        if (successTimerRef.current) {
            clearTimeout(successTimerRef.current);
        }
        setError('');
        setSuccess(msg);
        successTimerRef.current = setTimeout(() => {
            setSuccess('');
            successTimerRef.current = null;
        }, 3000);
    };

    const resetFields = () => {
        setTitle('');
        setAmount('');
        setCategory('');
        setDate('');
        setRecurring(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = title.trim();
        const numAmount = parseFloat(amount) || 0;

        if (!trimmedTitle) {
            showError('Please enter a title / merchant name.');
            return;
        }
        if (!numAmount || numAmount <= 0) {
            showError('Please enter a valid positive amount.');
            return;
        }
        if (!category) {
            showError('Please select a category.');
            return;
        }
        if (!date) {
            showError('Please select a date.');
            return;
        }

        try {
            await addTransaction({
                title: trimmedTitle,
                amount: numAmount,
                category,
                date,
                recurring,
            });
            resetFields();
            showSuccess('Transaction added successfully!');
        } catch (err) {
            const isConnError =
                err.message &&
                (err.message.includes('Unable to connect') ||
                    err.message.includes('Failed to fetch') ||
                    err.message.includes('NetworkError') ||
                    err.message.includes('ECONNREFUSED'));
            if (isConnError) {
                markOffline('Connection lost');
                showError(
                    'Connection lost: Server is offline. Your inputs are preserved — please retry once server is back online.'
                );
            } else {
                showError(err.message || 'Failed to add transaction. Please try again.');
            }
        }
    };

    return (
        <div id="transaction-form-container">
            <form className="transaction-form" id="expense-form" noValidate onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="tx-title">Title / Merchant</label>
                    <input
                        type="text"
                        id="tx-title"
                        name="title"
                        className="form-control"
                        placeholder="e.g. Netflix Subscription"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="tx-amount">Amount (₹)</label>
                    <input
                        type="number"
                        id="tx-amount"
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
                    <label htmlFor="tx-category">Category</label>
                    <select
                        id="tx-category"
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
                    <label htmlFor="tx-date">Date</label>
                    <input
                        type="date"
                        id="tx-date"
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
                        id="tx-recurring"
                        name="recurring"
                        checked={recurring}
                        onChange={(e) => setRecurring(e.target.checked)}
                    />
                    <label htmlFor="tx-recurring">Recurring Expense</label>
                </div>

                {/* Validation / feedback messages */}
                <p
                    className="form-error"
                    id="form-error"
                    role="alert"
                    aria-live="polite"
                    style={{ display: error ? 'block' : 'none' }}
                >
                    {error}
                </p>
                <p
                    className="form-success-msg"
                    id="form-success"
                    role="status"
                    aria-live="polite"
                    style={{ display: success ? 'block' : 'none' }}
                >
                    {success}
                </p>

                <button type="submit" className="btn-submit" id="btn-add-transaction">
                    Add Transaction
                </button>
            </form>
        </div>
    );
}
