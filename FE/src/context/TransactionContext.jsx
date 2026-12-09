import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
    fetchTransactionsApi,
    createTransactionApi,
    updateTransactionApi,
    deleteTransactionApi,
    importTransactionsApi,
} from '../api/transactionsApi';
import { fetchAllDashboardAnalytics } from '../api/analyticsApi';
import { validateTransaction, normalizeTransaction } from '../utils/validators';
import { detectAnomalies } from '../utils/anomaly';
import { filterTransactionsByDateRange } from '../utils/dateRange';
import {
    loadGuestTransactions,
    saveGuestTransactions,
    clearTransactionsStorage,
} from '../utils/guestStorage';
import { useAuth } from './AuthContext';
import { useDateRange } from './DateRangeContext';

function canonicalDate(rawDate) {
    if (!rawDate) return '';
    if (typeof rawDate === 'string') {
        return rawDate.includes('T') ? rawDate.split('T')[0] : rawDate.trim();
    }
    if (rawDate instanceof Date && !isNaN(rawDate.getTime())) {
        return rawDate.toISOString().split('T')[0];
    }
    return String(rawDate);
}

function generateId() {
    return typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2, 11);
}

function formatTransaction(tx) {
    const rawId = tx.id || tx._id;
    const cleanId = rawId ? String(rawId) : generateId();

    return {
        id: cleanId,
        title: typeof tx.title === 'string' ? tx.title.trim() : String(tx.title || '').trim(),
        amount: Number(tx.amount) || 0,
        category: typeof tx.category === 'string' ? tx.category.trim() : String(tx.category || '').trim(),
        date: canonicalDate(tx.date),
        recurring: Boolean(tx.recurring),
        description: typeof tx.description === 'string' ? tx.description.trim() : '',
        isAnomaly: Boolean(tx.isAnomaly),
        anomalyScore: tx.anomalyScore ?? null,
    };
}

const TransactionContext = createContext(null);

export function TransactionProvider({ children }) {
    const { user, isAuthenticated } = useAuth();
    const { dateRange } = useDateRange();

    const [rawTransactions, setRawTransactions] = useState(() =>
        isAuthenticated ? [] : loadGuestTransactions().map(formatTransaction)
    );
    const rawTransactionsRef = useRef(rawTransactions);
    rawTransactionsRef.current = rawTransactions;

    const dateRangeRef = useRef(dateRange);
    dateRangeRef.current = dateRange;
    const prevDateRangeRef = useRef(dateRange);

    const [backendData, setBackendData] = useState(null);
    const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState({
        isOnline: true,
        statusMessage: 'Synced just now',
        isInMemory: false,
    });
    const [unavailableError, setUnavailableError] = useState(null);
    const [editingTransaction, setEditingTransaction] = useState(null);

    const clearInMemoryState = useCallback(() => {
        setRawTransactions([]);
        rawTransactionsRef.current = [];
        setBackendData(null);
        setUnavailableError(null);
    }, []);

    const refreshAnalytics = useCallback(
        async (overrideRaw = null, overrideRange = null) => {
            const list = overrideRaw !== null ? overrideRaw : rawTransactionsRef.current;
            const activeRange = overrideRange !== null ? overrideRange : dateRangeRef.current;
            const filtered = filterTransactionsByDateRange(list, activeRange);

            if (!isAuthenticated) {
                setBackendData(null);
                setUnavailableError(null);
                setConnectionStatus({
                    isOnline: true,
                    statusMessage: 'Synced just now',
                    isInMemory: false,
                });
                return;
            }

            try {
                setIsAnalyticsLoading(true);
                const fetched = await fetchAllDashboardAnalytics(activeRange, true);

                if (fetched && fetched.isCurrent === false) {
                    return;
                }

                if (fetched) {
                    setConnectionStatus({
                        isOnline: true,
                        statusMessage: 'Synced just now',
                        isInMemory: false,
                    });
                    setUnavailableError(null);
                    setBackendData(fetched);
                }
                setIsAnalyticsLoading(false);
            } catch (apiError) {
                setIsAnalyticsLoading(false);
                console.warn('[KharchaSense Analytics API Warning]:', apiError.message);
                const hasInMemory = filtered.length > 0;
                setConnectionStatus({
                    isOnline: false,
                    statusMessage: hasInMemory ? 'Connection lost (In-memory)' : 'Unable to sync with server',
                    isInMemory: hasInMemory,
                });
                setUnavailableError(apiError.message || 'Unable to connect to KharchaSense backend server.');
                setBackendData(null);
            }
        },
        [isAuthenticated]
    );

    const reloadForUser = useCallback(
        async (overrideAuth = null, overrideUserId = null) => {
            const auth = overrideAuth !== null ? overrideAuth : isAuthenticated;
            const activeUserId = overrideUserId !== null ? overrideUserId : user?.id || null;

            if (auth) {
                try {
                    const apiTransactions = await fetchTransactionsApi();
                    const formatted = Array.isArray(apiTransactions)
                        ? apiTransactions.map(formatTransaction)
                        : [];
                    setRawTransactions(formatted);
                    rawTransactionsRef.current = formatted;

                    if (activeUserId) {
                        clearTransactionsStorage(activeUserId);
                    }

                    setConnectionStatus({
                        isOnline: true,
                        statusMessage: 'Synced just now',
                        isInMemory: false,
                    });
                    setUnavailableError(null);
                    await refreshAnalytics(formatted);
                    return formatted;
                } catch (error) {
                    console.error('[transactionStore] Failed to fetch authoritative transactions from MongoDB:', error);
                    setRawTransactions([]);
                    rawTransactionsRef.current = [];
                    setBackendData(null);
                    setConnectionStatus({
                        isOnline: false,
                        statusMessage: 'Unable to sync with server',
                        isInMemory: false,
                    });
                    setUnavailableError(
                        error.message ||
                            'Unable to load transactions from MongoDB. Please verify that the backend server is running and reload.'
                    );
                    throw error;
                }
            } else {
                const guestList = loadGuestTransactions().map(formatTransaction);
                setRawTransactions(guestList);
                rawTransactionsRef.current = guestList;
                setBackendData(null);
                setUnavailableError(null);
                return guestList;
            }
        },
        [isAuthenticated, user?.id, refreshAnalytics]
    );

    // Load authoritative transactions when authenticated session changes
    useEffect(() => {
        if (isAuthenticated) {
            reloadForUser().catch(() => {
                // Error already reflected in connectionStatus / unavailableError
            });
        } else {
            const guestList = loadGuestTransactions().map(formatTransaction);
            setRawTransactions(guestList);
            rawTransactionsRef.current = guestList;
            setBackendData(null);
            setUnavailableError(null);
            setConnectionStatus({
                isOnline: true,
                statusMessage: 'Synced just now',
                isInMemory: false,
            });
        }
    }, [isAuthenticated, user?.id, reloadForUser]);

    // Refresh analytics when active date range changes (skip initial render duplicate)
    useEffect(() => {
        if (prevDateRangeRef.current === dateRange) {
            return;
        }
        prevDateRangeRef.current = dateRange;
        if (isAuthenticated) {
            refreshAnalytics(rawTransactionsRef.current, dateRange);
        }
    }, [dateRange, isAuthenticated, refreshAnalytics]);

    const addTransaction = useCallback(
        async (transaction) => {
            const { isValid, errors } = validateTransaction(transaction);
            if (!isValid) {
                const msg = Object.entries(errors)
                    .map(([field, err]) => `${field}: ${err}`)
                    .join(', ');
                throw new Error(`Validation failed: ${msg}`);
            }

            if (isAuthenticated) {
                const created = await createTransactionApi({
                    title: transaction.title,
                    amount: transaction.amount,
                    category: transaction.category,
                    date: canonicalDate(transaction.date),
                    recurring: transaction.recurring,
                    description: transaction.description || '',
                });

                const formatted = formatTransaction(created);
                const nextList = [...rawTransactionsRef.current, formatted];
                setRawTransactions(nextList);
                rawTransactionsRef.current = nextList;
                await refreshAnalytics(nextList);
                return formatted;
            } else {
                const normalized = normalizeTransaction({
                    ...transaction,
                    id: transaction.id || generateId(),
                    date: canonicalDate(transaction.date),
                });
                const formatted = formatTransaction(normalized);
                const nextList = [...rawTransactionsRef.current, formatted];
                setRawTransactions(nextList);
                rawTransactionsRef.current = nextList;
                saveGuestTransactions(nextList);
                return formatted;
            }
        },
        [isAuthenticated, refreshAnalytics]
    );

    const applyTransactionsUpdate = useCallback((updater) => {
        const nextSnapshot = updater(rawTransactionsRef.current);
        rawTransactionsRef.current = nextSnapshot;
        setRawTransactions((prev) => {
            const next = updater(prev);
            rawTransactionsRef.current = next;
            return next;
        });
        return nextSnapshot;
    }, []);

    const updateTransaction = useCallback(
        async (id, updates) => {
            if (!id) throw new Error('Transaction ID is required for update.');

            const existing = rawTransactionsRef.current.find((t) => String(t.id) === String(id));
            if (!existing) {
                throw new Error(`Transaction with ID "${id}" was not found.`);
            }

            const candidate = { ...existing, ...updates, id: existing.id };
            const { isValid, errors } = validateTransaction(candidate);
            if (!isValid) {
                const msg = Object.entries(errors)
                    .map(([field, err]) => `${field}: ${err}`)
                    .join(', ');
                throw new Error(`Validation failed: ${msg}`);
            }

            if (isAuthenticated) {
                const updated = await updateTransactionApi(id, {
                    title: candidate.title,
                    amount: candidate.amount,
                    category: candidate.category,
                    date: canonicalDate(candidate.date),
                    recurring: candidate.recurring,
                    description: candidate.description || '',
                });

                const formatted = formatTransaction(updated);
                const nextList = applyTransactionsUpdate((prev) =>
                    prev.map((t) => (String(t.id) === String(id) ? formatted : t))
                );
                await refreshAnalytics(nextList);
                return formatted;
            } else {
                const formatted = formatTransaction(candidate);
                const nextList = applyTransactionsUpdate((prev) =>
                    prev.map((t) => (String(t.id) === String(id) ? formatted : t))
                );
                saveGuestTransactions(nextList);
                return formatted;
            }
        },
        [isAuthenticated, refreshAnalytics, applyTransactionsUpdate]
    );

    const deleteTransaction = useCallback(
        async (id) => {
            if (!id) return false;

            const exists = rawTransactionsRef.current.some((t) => String(t.id) === String(id));
            if (!exists) return false;

            if (isAuthenticated) {
                await deleteTransactionApi(id);
                const nextList = applyTransactionsUpdate((prev) =>
                    prev.filter((t) => String(t.id) !== String(id))
                );
                await refreshAnalytics(nextList);
                return true;
            } else {
                const nextList = applyTransactionsUpdate((prev) =>
                    prev.filter((t) => String(t.id) !== String(id))
                );
                saveGuestTransactions(nextList);
                return true;
            }
        },
        [isAuthenticated, refreshAnalytics, applyTransactionsUpdate]
    );

    const importTransactions = useCallback(
        async (demoTransactions, append = true) => {
            if (!Array.isArray(demoTransactions)) {
                throw new TypeError('importTransactions: first argument must be an array.');
            }

            const accepted = [];
            for (const tx of demoTransactions) {
                const { isValid, errors } = validateTransaction(tx);
                if (!isValid) {
                    const reason = Object.entries(errors).map(([f, e]) => `${f}: ${e}`).join(', ');
                    console.warn(`loadDemoData: skipping "${tx?.title ?? 'Untitled'}" -- ${reason}`);
                    continue;
                }
                accepted.push({
                    title: String(tx.title).trim(),
                    amount: Number(tx.amount),
                    category: String(tx.category).trim(),
                    date: canonicalDate(tx.date),
                    recurring: Boolean(tx.recurring),
                    description: tx.description ? String(tx.description).trim() : '',
                });
            }

            if (accepted.length === 0) {
                return { imported: [], importedCount: 0, duplicatesSkipped: 0 };
            }

            if (isAuthenticated) {
                const apiResult = await importTransactionsApi(accepted);
                const rawList = Array.isArray(apiResult)
                    ? apiResult
                    : apiResult?.transactions || [];
                const formattedList = rawList.map(formatTransaction);
                const nextList = applyTransactionsUpdate((prev) =>
                    append ? [...prev, ...formattedList] : formattedList
                );
                await refreshAnalytics(nextList);
                return {
                    imported: formattedList,
                    importedCount:
                        typeof apiResult?.importedCount === 'number'
                            ? apiResult.importedCount
                            : formattedList.length,
                    duplicatesSkipped: Number(apiResult?.duplicatesSkipped || 0),
                };
            } else {
                const localList = accepted.map((t) => formatTransaction({ ...t, id: generateId() }));
                const nextList = applyTransactionsUpdate((prev) =>
                    append ? [...prev, ...localList] : localList
                );
                saveGuestTransactions(nextList);
                return {
                    imported: localList,
                    importedCount: localList.length,
                    duplicatesSkipped: 0,
                };
            }
        },
        [isAuthenticated, refreshAnalytics, applyTransactionsUpdate]
    );

    const retrySync = useCallback(async () => {
        if (isAuthenticated) {
            try {
                await reloadForUser();
            } catch (err) {
                console.warn('[RetrySync] Server still unreachable:', err);
            }
        } else {
            await refreshAnalytics();
        }
    }, [isAuthenticated, reloadForUser, refreshAnalytics]);

    const markOffline = useCallback((statusMessage = 'Connection lost') => {
        const filtered = filterTransactionsByDateRange(rawTransactionsRef.current, dateRange);
        setConnectionStatus({
            isOnline: false,
            statusMessage,
            isInMemory: filtered.length > 0,
        });
    }, [dateRange]);

    const dateFilteredTransactions = useMemo(
        () => filterTransactionsByDateRange(rawTransactions, dateRange),
        [rawTransactions, dateRange]
    );

    const analyzedTransactions = useMemo(() => {
        if (isAuthenticated && backendData?.anomalies) {
            const backendAnomalyList = backendData.anomalies?.anomalies || [];
            const anomalyMap = new Map();
            backendAnomalyList.forEach((a) => {
                const idStr = String(a.id || a._id || '');
                if (idStr) anomalyMap.set(idStr, a);
            });

            return dateFilteredTransactions.map((t) => {
                const txId = String(t.id || t._id || '');
                const matched = txId ? anomalyMap.get(txId) : null;
                if (matched) {
                    return {
                        ...t,
                        isAnomaly: true,
                        zScore: matched.zScore,
                        anomalyReason: matched.anomalyReason,
                        categoryMean: matched.categoryMean,
                    };
                }
                return {
                    ...t,
                    isAnomaly: false,
                    zScore: 0,
                };
            });
        }

        return detectAnomalies(dateFilteredTransactions);
    }, [isAuthenticated, backendData, dateFilteredTransactions]);

    const value = useMemo(
        () => ({
            rawTransactions,
            dateFilteredTransactions,
            analyzedTransactions,
            backendData,
            isAnalyticsLoading,
            connectionStatus,
            unavailableError,
            editingTransaction,
            setEditingTransaction,
            clearInMemoryState,
            addTransaction,
            updateTransaction,
            deleteTransaction,
            importTransactions,
            retrySync,
            markOffline,
        }),
        [
            rawTransactions,
            dateFilteredTransactions,
            analyzedTransactions,
            backendData,
            isAnalyticsLoading,
            connectionStatus,
            unavailableError,
            editingTransaction,
            clearInMemoryState,
            addTransaction,
            updateTransaction,
            deleteTransaction,
            importTransactions,
            retrySync,
            markOffline,
        ]
    );

    return <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>;
}

export function useTransactions() {
    const ctx = useContext(TransactionContext);
    if (!ctx) throw new Error('useTransactions must be used inside TransactionProvider');
    return ctx;
}
