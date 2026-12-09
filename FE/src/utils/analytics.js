function extractValidAmount(transaction) {
    if (!transaction || typeof transaction !== 'object') return 0;

    const rawAmount = transaction.amount;
    if (rawAmount === null || rawAmount === undefined || typeof rawAmount === 'symbol') return 0;

    let numericAmount;
    if (typeof rawAmount === 'string') {
        const cleaned = rawAmount.replace(/[^0-9.-]+/g, '');
        numericAmount = Number(cleaned);
    } else {
        numericAmount = Number(rawAmount);
    }

    return !isNaN(numericAmount) && isFinite(numericAmount) && numericAmount >= 0 ? numericAmount : 0;
}

function extractDateKey(transaction) {
    if (!transaction || typeof transaction !== 'object' || !transaction.date) return 'Unknown';

    const rawDate = transaction.date;

    if (typeof rawDate === 'string') {
        const trimmed = rawDate.trim();
        if (!trimmed) return 'Unknown';
        if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.substring(0, 10);
        const parsedTimestamp = Date.parse(trimmed);
        if (!isNaN(parsedTimestamp)) {
            const d = new Date(parsedTimestamp);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        return trimmed;
    }

    if (rawDate instanceof Date && !isNaN(rawDate.getTime())) {
        const year = rawDate.getFullYear();
        const month = String(rawDate.getMonth() + 1).padStart(2, '0');
        const day = String(rawDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    if (typeof rawDate === 'number' && !isNaN(rawDate)) {
        const d = new Date(rawDate);
        if (!isNaN(d.getTime())) {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
    }

    return 'Unknown';
}

export function calculateTotalExpenses(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return 0;
    const total = transactions.reduce((sum, transaction) => sum + extractValidAmount(transaction), 0);
    return Number(total.toFixed(2));
}

export function calculateTotalTransactions(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return 0;
    return transactions.filter((t) => t !== null && typeof t === 'object' && !Array.isArray(t)).length;
}

export function calculateCategoryTotals(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return {};

    const totals = Object.create(null);
    for (const transaction of transactions) {
        if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction)) continue;

        const category =
            transaction.category && typeof transaction.category === 'string' && transaction.category.trim() !== ''
                ? transaction.category.trim()
                : 'Uncategorized';

        const amount = extractValidAmount(transaction);
        const current = Object.hasOwn(totals, category) ? totals[category] : 0;
        totals[category] = Number((current + amount).toFixed(2));
    }

    return totals;
}

export function getHighestSpendingCategory(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return null;

    const categoryTotals = calculateCategoryTotals(transactions);
    const categories = Object.keys(categoryTotals);
    if (categories.length === 0) return null;

    let highestCategory = categories[0];
    let maxAmount = categoryTotals[highestCategory];

    for (const category of categories) {
        if (categoryTotals[category] > maxAmount) {
            maxAmount = categoryTotals[category];
            highestCategory = category;
        }
    }

    return {
        category: highestCategory,
        amount: maxAmount,
        total: maxAmount,
    };
}

export function generateDashboardSummary(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        return {
            totalExpenses: 0,
            totalTransactions: 0,
            highestSpendingCategory: null,
        };
    }

    const highest = getHighestSpendingCategory(transactions);

    return {
        totalExpenses: calculateTotalExpenses(transactions),
        totalTransactions: calculateTotalTransactions(transactions),
        highestSpendingCategory: highest ? highest.category : null,
    };
}

export function calculateDailyTotals(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return {};

    const dailyTotals = {};
    for (const transaction of transactions) {
        if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction)) continue;

        const dateKey = extractDateKey(transaction);
        const amount = extractValidAmount(transaction);
        const current = dailyTotals[dateKey] || 0;
        dailyTotals[dateKey] = Number((current + amount).toFixed(2));
    }

    const sortedKeys = Object.keys(dailyTotals).sort((a, b) => {
        if (a === 'Unknown') return 1;
        if (b === 'Unknown') return -1;
        return a.localeCompare(b);
    });

    const sortedTotals = {};
    for (const key of sortedKeys) {
        sortedTotals[key] = dailyTotals[key];
    }

    return sortedTotals;
}

export function getCategorySpendingData(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        return {
            labels: [],
            data: [],
            datasets: [{ label: 'Spending by Category', data: [] }],
            breakdown: [],
        };
    }

    const categoryTotals = calculateCategoryTotals(transactions);
    const labels = Object.keys(categoryTotals);
    const data = labels.map((category) => categoryTotals[category]);
    const breakdown = labels.map((category) => ({
        category,
        amount: categoryTotals[category],
        total: categoryTotals[category],
    }));

    return {
        labels,
        data,
        datasets: [{ label: 'Spending by Category', data }],
        breakdown,
    };
}

export function getDailySpendingData(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        return {
            labels: [],
            data: [],
            datasets: [{ label: 'Daily Spending', data: [] }],
        };
    }

    const dailyTotals = calculateDailyTotals(transactions);
    const labels = Object.keys(dailyTotals);
    const data = labels.map((date) => dailyTotals[date]);

    return {
        labels,
        data,
        datasets: [{ label: 'Daily Spending', data }],
    };
}

export function normalizeCategoryData(input) {
    if (!input) {
        return { labels: [], data: [], datasets: [{ label: 'Spending by Category', data: [] }] };
    }
    if (Array.isArray(input)) {
        return getCategorySpendingData(input);
    }
    if (input && typeof input === 'object') {
        if (Array.isArray(input.labels) && Array.isArray(input.data)) {
            return {
                labels: input.labels,
                data: input.data.map((v) => (typeof v === 'number' && !isNaN(v) && isFinite(v) ? v : 0)),
                datasets: input.datasets || [{ label: 'Spending by Category', data: input.data }],
            };
        }
        const labels = Object.keys(input);
        const data = labels.map((k) => {
            const v = Number(input[k]);
            return !isNaN(v) && isFinite(v) ? v : 0;
        });
        return {
            labels,
            data,
            datasets: [{ label: 'Spending by Category', data }],
        };
    }
    return { labels: [], data: [], datasets: [{ label: 'Spending by Category', data: [] }] };
}

export function normalizeDailyData(input) {
    if (!input) {
        return { labels: [], data: [], datasets: [{ label: 'Daily Spending', data: [] }] };
    }
    if (Array.isArray(input)) {
        return getDailySpendingData(input);
    }
    if (input && typeof input === 'object') {
        if (Array.isArray(input.labels) && Array.isArray(input.data)) {
            return {
                labels: input.labels,
                data: input.data.map((v) => (typeof v === 'number' && !isNaN(v) && isFinite(v) ? v : 0)),
                datasets: input.datasets || [{ label: 'Daily Spending', data: input.data }],
            };
        }
        const labels = Object.keys(input).sort();
        const data = labels.map((k) => {
            const v = Number(input[k]);
            return !isNaN(v) && isFinite(v) ? v : 0;
        });
        return {
            labels,
            data,
            datasets: [{ label: 'Daily Spending', data }],
        };
    }
    return { labels: [], data: [], datasets: [{ label: 'Daily Spending', data: [] }] };
}
