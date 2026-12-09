export function formatDateISO(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthName = months[parseInt(m, 10) - 1] || m;
    return `${monthName} ${parseInt(d, 10)}, ${y}`;
}

export function calculatePresetRange(presetType) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    switch (presetType) {
        case 'this-month': {
            const start = new Date(currentYear, currentMonth, 1);
            const end = new Date(currentYear, currentMonth + 1, 0);
            const startStr = formatDateISO(start);
            const endStr = formatDateISO(end);
            return {
                type: 'this-month',
                startDate: startStr,
                endDate: endStr,
                label: `${formatDisplayDate(startStr)} - ${formatDisplayDate(endStr)}`,
            };
        }
        case 'last-30': {
            const start = new Date();
            start.setDate(now.getDate() - 30);
            const startStr = formatDateISO(start);
            const endStr = formatDateISO(now);
            return {
                type: 'last-30',
                startDate: startStr,
                endDate: endStr,
                label: 'Last 30 Days',
            };
        }
        case 'last-90': {
            const start = new Date();
            start.setDate(now.getDate() - 90);
            const startStr = formatDateISO(start);
            const endStr = formatDateISO(now);
            return {
                type: 'last-90',
                startDate: startStr,
                endDate: endStr,
                label: 'Last 90 Days',
            };
        }
        case 'this-year': {
            const start = new Date(currentYear, 0, 1);
            const end = new Date(currentYear, 11, 31);
            const startStr = formatDateISO(start);
            const endStr = formatDateISO(end);
            return {
                type: 'this-year',
                startDate: startStr,
                endDate: endStr,
                label: `Year ${currentYear}`,
            };
        }
        case 'all':
        default:
            return {
                type: 'all',
                startDate: null,
                endDate: null,
                label: 'All Time',
            };
    }
}

export function filterTransactionsByDateRange(transactions, activeRange) {
    if (!Array.isArray(transactions)) return [];
    if (!activeRange || activeRange.type === 'all' || (!activeRange.startDate && !activeRange.endDate)) {
        return transactions;
    }

    return transactions.filter((tx) => {
        if (!tx || !tx.date) return false;
        const txDate = String(tx.date).trim();
        if (activeRange.startDate && txDate < activeRange.startDate) return false;
        if (activeRange.endDate && txDate > activeRange.endDate) return false;
        return true;
    });
}
