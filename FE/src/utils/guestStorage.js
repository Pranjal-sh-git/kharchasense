function isLocalStorageAvailable() {
    return typeof localStorage !== 'undefined';
}

export function loadGuestTransactions() {
    if (!isLocalStorageAvailable()) return [];
    try {
        let raw = localStorage.getItem('kharchasense_transactions_guest');
        if (!raw) {
            raw = localStorage.getItem('expense_tracker_transactions_guest');
        }
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error('guestStorage.loadGuestTransactions: failed to parse stored guest data.', error);
        return [];
    }
}

export function saveGuestTransactions(transactions) {
    if (!isLocalStorageAvailable()) return false;
    try {
        const list = Array.isArray(transactions) ? transactions : [];
        localStorage.setItem('kharchasense_transactions_guest', JSON.stringify(list));
        return true;
    } catch (error) {
        console.error('guestStorage.saveGuestTransactions: failed to persist guest data.', error);
        return false;
    }
}

export function clearTransactionsStorage(userId) {
    if (!isLocalStorageAvailable()) return false;
    try {
        if (userId) {
            localStorage.removeItem(`kharchasense_transactions_${userId}`);
        } else {
            localStorage.removeItem('kharchasense_transactions_guest');
        }
        return true;
    } catch (error) {
        console.error('guestStorage.clearTransactionsStorage: failed to clear data.', error);
        return false;
    }
}
