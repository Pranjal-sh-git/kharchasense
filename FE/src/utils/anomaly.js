export const ANOMALY_Z_THRESHOLD = 2;

export function calculateMean(values) {
    if (!Array.isArray(values) || values.length === 0) return 0;

    const validValues = values
        .map((v) => (v !== null && v !== undefined && typeof v !== 'symbol' && typeof v !== 'boolean' ? Number(v) : NaN))
        .filter((v) => !isNaN(v) && isFinite(v));

    if (validValues.length === 0) return 0;

    const sum = validValues.reduce((acc, curr) => acc + curr, 0);
    return sum / validValues.length;
}

export function calculateStandardDeviation(values) {
    if (!Array.isArray(values) || values.length <= 1) return 0;

    const validValues = values
        .map((v) => (v !== null && v !== undefined && typeof v !== 'symbol' && typeof v !== 'boolean' ? Number(v) : NaN))
        .filter((v) => !isNaN(v) && isFinite(v));

    if (validValues.length <= 1) return 0;

    const mean = calculateMean(validValues);
    const squaredDifferencesSum = validValues.reduce(
        (acc, curr) => acc + Math.pow(curr - mean, 2),
        0
    );
    const variance = squaredDifferencesSum / validValues.length;

    return Math.sqrt(variance);
}

export function calculateZScore(value, mean, standardDeviation) {
    if (
        standardDeviation === null ||
        standardDeviation === undefined ||
        typeof standardDeviation === 'symbol' ||
        typeof standardDeviation === 'boolean'
    ) {
        return 0;
    }

    const numStd = Number(standardDeviation);
    if (isNaN(numStd) || !isFinite(numStd) || numStd === 0) return 0;

    if (value === null || value === undefined || typeof value === 'symbol' || typeof value === 'boolean') return 0;
    if (mean === null || mean === undefined || typeof mean === 'symbol' || typeof mean === 'boolean') return 0;

    const numVal = Number(value);
    const numMean = Number(mean);
    if (isNaN(numVal) || !isFinite(numVal) || isNaN(numMean) || !isFinite(numMean)) return 0;

    return (numVal - numMean) / numStd;
}

export function groupByCategory(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return {};

    return transactions.reduce((groups, transaction) => {
        if (!transaction || typeof transaction !== 'object') return groups;

        const category =
            transaction.category && typeof transaction.category === 'string' && transaction.category.trim() !== ''
                ? transaction.category.trim()
                : 'Uncategorized';

        if (!groups[category]) groups[category] = [];
        groups[category].push(transaction);
        return groups;
    }, {});
}

export function calculateCategoryStats(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return {};

    const grouped = groupByCategory(transactions);
    const stats = {};

    for (const [category, txList] of Object.entries(grouped)) {
        const validAmounts = txList
            .map((t) => {
                if (
                    !t ||
                    typeof t !== 'object' ||
                    t.amount === null ||
                    t.amount === undefined ||
                    typeof t.amount === 'symbol' ||
                    typeof t.amount === 'boolean'
                ) {
                    return NaN;
                }
                return Number(t.amount);
            })
            .filter((amt) => !isNaN(amt) && isFinite(amt));

        const mean = calculateMean(validAmounts);
        const standardDeviation = calculateStandardDeviation(validAmounts);
        const total = validAmounts.reduce((sum, a) => sum + a, 0);

        stats[category] = {
            mean: Number(mean.toFixed(2)),
            rawMean: mean,
            standardDeviation: Number(standardDeviation.toFixed(2)),
            rawStandardDeviation: standardDeviation,
            count: validAmounts.length,
            total: Number(total.toFixed(2)),
            validAmounts,
        };
    }

    return stats;
}

export function detectAnomalies(transactions, threshold = ANOMALY_Z_THRESHOLD) {
    if (!Array.isArray(transactions) || transactions.length === 0) return [];

    const numericThreshold =
        typeof threshold === 'number' && !isNaN(threshold) && isFinite(threshold)
            ? Math.abs(threshold)
            : ANOMALY_Z_THRESHOLD;

    const categoryStats = calculateCategoryStats(transactions);

    return transactions.map((transaction) => {
        if (!transaction || typeof transaction !== 'object') {
            return {
                isAnomaly: false,
                zScore: 0,
                categoryMean: 0,
                categoryStandardDeviation: 0,
                anomalyReason: null,
            };
        }

        const category =
            transaction.category && typeof transaction.category === 'string' && transaction.category.trim() !== ''
                ? transaction.category.trim()
                : 'Uncategorized';

        const isInvalidAmount =
            transaction.amount === null ||
            transaction.amount === undefined ||
            typeof transaction.amount === 'symbol' ||
            typeof transaction.amount === 'boolean' ||
            isNaN(Number(transaction.amount)) ||
            !isFinite(Number(transaction.amount));

        if (isInvalidAmount) {
            const catStats = categoryStats[category] || { mean: 0, standardDeviation: 0 };
            return {
                ...transaction,
                isAnomaly: false,
                zScore: 0,
                categoryMean: catStats.mean || 0,
                categoryStandardDeviation: catStats.standardDeviation || 0,
                anomalyReason: null,
            };
        }

        const amount = Number(transaction.amount);
        const stats = categoryStats[category];

        if (!stats || stats.count < 2 || stats.rawStandardDeviation === 0) {
            return {
                ...transaction,
                isAnomaly: false,
                zScore: 0,
                categoryMean: stats ? stats.mean : amount,
                categoryStandardDeviation: 0,
                anomalyReason: null,
            };
        }

        const zScoreRaw = calculateZScore(amount, stats.rawMean, stats.rawStandardDeviation);
        const zScore = Number(zScoreRaw.toFixed(2));
        const isAnomaly = Math.abs(zScoreRaw) >= numericThreshold;

        let anomalyReason = null;
        if (isAnomaly) {
            const direction = zScoreRaw > 0 ? 'higher' : 'lower';
            anomalyReason = `Unusually ${direction} expense for "${category}" (₹${amount.toFixed(2)} vs category avg ₹${stats.mean.toFixed(2)}, Z-Score: ${zScore > 0 ? '+' : ''}${zScore.toFixed(2)})`;
        }

        return {
            ...transaction,
            isAnomaly,
            zScore,
            categoryMean: stats.mean,
            categoryStandardDeviation: stats.standardDeviation,
            anomalyReason,
        };
    });
}

export function countAnomalies(transactions, threshold = ANOMALY_Z_THRESHOLD) {
    if (!Array.isArray(transactions) || transactions.length === 0) return 0;

    const hasAnomalyFlags = transactions.every(
        (t) => t && typeof t === 'object' && typeof t.isAnomaly === 'boolean'
    );

    const analyzedList = hasAnomalyFlags ? transactions : detectAnomalies(transactions, threshold);
    return analyzedList.filter((t) => Boolean(t?.isAnomaly)).length;
}

export function getAnomalySummary(transactions, threshold = ANOMALY_Z_THRESHOLD) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        return {
            totalTransactions: 0,
            anomalyCount: 0,
            anomalyRate: 0,
            anomalies: [],
            anomaliesByCategory: {},
        };
    }

    const analyzedList = detectAnomalies(transactions, threshold);
    const anomalies = analyzedList.filter((t) => Boolean(t.isAnomaly));
    const anomalyCount = anomalies.length;
    const totalTransactions = analyzedList.length;
    const anomalyRate = totalTransactions > 0 ? Number(((anomalyCount / totalTransactions) * 100).toFixed(2)) : 0;

    const anomaliesByCategory = anomalies.reduce((acc, t) => {
        const cat = t.category || 'Uncategorized';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});

    return {
        totalTransactions,
        anomalyCount,
        anomalyRate,
        anomalies,
        anomaliesByCategory,
    };
}
