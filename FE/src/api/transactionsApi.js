import apiClient from './client';

export async function fetchTransactionsApi(params = {}) {
    let allTransactions = [];
    let page = 1;
    let totalPages = 1;

    do {
        const queryParams = new URLSearchParams({
            limit: '100',
            page: String(page),
            ...params,
        });

        const response = await apiClient.get(`/api/transactions?${queryParams.toString()}`);
        const data = response?.data;
        const list = Array.isArray(data) ? data : (data?.transactions || []);
        allTransactions = allTransactions.concat(list);

        totalPages = data?.pagination?.totalPages || 1;
        page++;
    } while (page <= totalPages);

    return allTransactions;
}

export async function createTransactionApi(tx) {
    const payload = {
        title: tx.title,
        amount: Number(tx.amount),
        category: tx.category,
        date: tx.date,
        recurring: Boolean(tx.recurring),
        description: tx.description || '',
    };

    const response = await apiClient.post('/api/transactions', payload);
    return response?.data || response;
}

export async function updateTransactionApi(id, updates) {
    if (!id) throw new Error('Transaction ID is required for update.');

    const payload = { ...updates };
    if (payload.amount !== undefined) {
        payload.amount = Number(payload.amount);
    }
    if (payload.recurring !== undefined) {
        payload.recurring = Boolean(payload.recurring);
    }

    const response = await apiClient.put(`/api/transactions/${id}`, payload);
    return response?.data || response;
}

export async function deleteTransactionApi(id) {
    if (!id) throw new Error('Transaction ID is required for deletion.');
    const response = await apiClient.delete(`/api/transactions/${id}`);
    return response?.data || response;
}

export async function importTransactionsApi(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        return { transactions: [], importedCount: 0, duplicatesSkipped: 0 };
    }

    const cleanedBatch = transactions.map((tx) => ({
        title: tx.title,
        amount: Number(tx.amount),
        category: tx.category,
        date: tx.date,
        recurring: Boolean(tx.recurring),
        description: tx.description || '',
    }));

    const response = await apiClient.post('/api/transactions/import', { transactions: cleanedBatch });
    const data = response?.data;
    if (Array.isArray(data)) {
        return { transactions: data, importedCount: data.length, duplicatesSkipped: 0 };
    }
    const list = data && Array.isArray(data.transactions) ? data.transactions : [];
    return {
        transactions: list,
        importedCount: typeof data?.importedCount === 'number' ? data.importedCount : list.length,
        duplicatesSkipped: typeof data?.duplicatesSkipped === 'number' ? data.duplicatesSkipped : 0,
    };
}
