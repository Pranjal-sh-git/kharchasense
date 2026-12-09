export const ANOMALY_Z_THRESHOLD = 2;

/**
 * Minimum number of peer valid transactions required in the same category
 * (excluding the transaction being evaluated) to form a statistical baseline.
 */
export const MIN_BASELINE_COUNT = 3;

/**
 * Normalizes a transaction's category name safely and consistently.
 * Trims non-empty strings and falls back to 'Uncategorized'.
 *
 * @param {Object} transaction - Transaction object.
 * @returns {string} Normalized category name.
 */
function normalizeCategory(transaction) {
    if (
        transaction &&
        typeof transaction === 'object' &&
        !Array.isArray(transaction) &&
        typeof transaction.category === 'string' &&
        transaction.category.trim() !== ''
    ) {
        return transaction.category.trim();
    }
    return 'Uncategorized';
}

function isInvalidTransactionAmount(amount) {
    if (
        amount === null ||
        amount === undefined ||
        typeof amount === 'symbol' ||
        typeof amount === 'boolean'
    ) {
        return true;
    }
    const numeric = Number(amount);
    return isNaN(numeric) || !isFinite(numeric);
}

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

    const groups = Object.create(null);
    for (const transaction of transactions) {
        if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction)) continue;

        const category = normalizeCategory(transaction);
        if (!Object.hasOwn(groups, category)) {
            groups[category] = [];
        }
        groups[category].push(transaction);
    }

    return Object.keys(groups).length === 0 ? {} : groups;
}

export function calculateCategoryStats(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) return {};

    const grouped = groupByCategory(transactions);
    const stats = Object.create(null);

    for (const [category, txList] of Object.entries(grouped)) {
        const validAmounts = txList
            .map((t) => {
                if (!t || typeof t !== 'object' || Array.isArray(t) || isInvalidTransactionAmount(t.amount)) {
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

/**
 * Detects statistical spending anomalies per category using a leave-one-out
 * (self-excluding) Z-score baseline.
 *
 * Approach:
 * - Groups valid transaction amounts by normalized category name in a null-prototype map.
 * - For each transaction, excludes that transaction itself from its category baseline
 *   before computing peer mean and population standard deviation, preventing a large
 *   outlier from masking itself in small-to-moderate category datasets.
 * - Flags transactions when |Z| >= threshold (default: ANOMALY_Z_THRESHOLD = 2).
 *
 * Statistical limitations:
 * - Minimum peer sample size (MIN_BASELINE_COUNT = 3): Categories with fewer than 3 peer
 *   valid transactions (fewer than 4 total valid transactions) lack a reliable baseline
 *   and return `isAnomaly: false` with `zScore: 0`.
 * - Multiple-outlier masking: Leave-one-out excludes only the evaluated transaction; if
 *   multiple extreme outliers exist in the same category, remaining outliers still
 *   inflate the peer standard deviation.
 * - Zero-variance baselines: When all peer amounts are identical (stdDev === 0), Z-score
 *   is undefined and `isAnomaly: false` is returned to avoid division by zero.
 * - Distributional assumption: Z-score assumes roughly symmetric spending; strongly skewed
 *   or multimodal categories may affect outlier sensitivity at |Z| >= 2.
 *
 * @param {Array<Object>} transactions - Transactions to evaluate.
 * @param {number} [threshold=ANOMALY_Z_THRESHOLD] - Absolute Z-score threshold (default 2).
 * @param {number} [minBaselineCount=MIN_BASELINE_COUNT] - Minimum peer transactions required (default 3).
 * @returns {Array<Object>} Transactions annotated with anomaly metadata.
 */
export function detectAnomalies(
    transactions,
    threshold = ANOMALY_Z_THRESHOLD,
    minBaselineCount = MIN_BASELINE_COUNT
) {
    if (!Array.isArray(transactions) || transactions.length === 0) return [];

    const numericThreshold =
        typeof threshold === 'number' && !isNaN(threshold) && isFinite(threshold)
            ? Math.abs(threshold)
            : ANOMALY_Z_THRESHOLD;

    const minBaseline =
        typeof minBaselineCount === 'number' &&
        !isNaN(minBaselineCount) &&
        isFinite(minBaselineCount) &&
        minBaselineCount >= 0
            ? minBaselineCount
            : MIN_BASELINE_COUNT;

    const categoryValidMap = Object.create(null);

    transactions.forEach((tx, index) => {
        if (!tx || typeof tx !== 'object' || Array.isArray(tx) || isInvalidTransactionAmount(tx.amount)) {
            return;
        }

        const category = normalizeCategory(tx);
        if (!Object.hasOwn(categoryValidMap, category)) {
            categoryValidMap[category] = [];
        }
        categoryValidMap[category].push({
            index,
            amount: Number(tx.amount),
        });
    });

    return transactions.map((transaction, index) => {
        if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction)) {
            return {
                isAnomaly: false,
                zScore: 0,
                categoryMean: 0,
                categoryStandardDeviation: 0,
                anomalyReason: null,
            };
        }

        if (isInvalidTransactionAmount(transaction.amount)) {
            return {
                ...transaction,
                isAnomaly: false,
                zScore: 0,
                categoryMean: 0,
                categoryStandardDeviation: 0,
                anomalyReason: null,
            };
        }

        const category = normalizeCategory(transaction);
        const amount = Number(transaction.amount);
        const categoryEntries = Object.hasOwn(categoryValidMap, category) ? categoryValidMap[category] : [];

        // Leave-one-out baseline: exclude current transaction to avoid self-masking.
        const baselineAmounts = categoryEntries
            .filter((entry) => entry.index !== index)
            .map((entry) => entry.amount);

        if (baselineAmounts.length < minBaseline) {
            const fallbackMean =
                baselineAmounts.length > 0 ? Number(calculateMean(baselineAmounts).toFixed(2)) : amount;
            return {
                ...transaction,
                isAnomaly: false,
                zScore: 0,
                categoryMean: fallbackMean,
                categoryStandardDeviation: 0,
                anomalyReason: null,
            };
        }

        const baselineMeanRaw = calculateMean(baselineAmounts);
        const baselineStdDevRaw = calculateStandardDeviation(baselineAmounts);
        const baselineMean = Number(baselineMeanRaw.toFixed(2));
        const baselineStdDev = Number(baselineStdDevRaw.toFixed(2));

        if (baselineStdDevRaw === 0) {
            return {
                ...transaction,
                isAnomaly: false,
                zScore: 0,
                categoryMean: baselineMean,
                categoryStandardDeviation: 0,
                anomalyReason: null,
            };
        }

        const zScoreRaw = calculateZScore(amount, baselineMeanRaw, baselineStdDevRaw);
        const zScore = Number(zScoreRaw.toFixed(2));
        const isAnomaly = Math.abs(zScoreRaw) >= numericThreshold;

        let anomalyReason = null;
        if (isAnomaly) {
            const direction = zScoreRaw > 0 ? 'higher' : 'lower';
            anomalyReason = `Unusually ${direction} expense for "${category}" (₹${amount.toFixed(2)} vs category avg ₹${baselineMean.toFixed(2)}, Z-Score: ${zScore > 0 ? '+' : ''}${zScore.toFixed(2)})`;
        }

        return {
            ...transaction,
            isAnomaly,
            zScore,
            categoryMean: baselineMean,
            categoryStandardDeviation: baselineStdDev,
            anomalyReason,
        };
    });
}

export function countAnomalies(
    transactions,
    threshold = ANOMALY_Z_THRESHOLD,
    minBaselineCount = MIN_BASELINE_COUNT
) {
    if (!Array.isArray(transactions) || transactions.length === 0) return 0;

    const hasAnomalyFlags = transactions.every(
        (t) => t && typeof t === 'object' && typeof t.isAnomaly === 'boolean'
    );

    const analyzedList = hasAnomalyFlags
        ? transactions
        : detectAnomalies(transactions, threshold, minBaselineCount);
    return analyzedList.filter((t) => Boolean(t?.isAnomaly)).length;
}

export function getAnomalySummary(
    transactions,
    threshold = ANOMALY_Z_THRESHOLD,
    minBaselineCount = MIN_BASELINE_COUNT
) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        return {
            totalTransactions: 0,
            anomalyCount: 0,
            anomalyRate: 0,
            anomalies: [],
            anomaliesByCategory: {},
        };
    }

    const analyzedList = detectAnomalies(transactions, threshold, minBaselineCount);
    const anomalies = analyzedList.filter((t) => Boolean(t.isAnomaly));
    const anomalyCount = anomalies.length;
    const totalTransactions = analyzedList.length;
    const anomalyRate = totalTransactions > 0 ? Number(((anomalyCount / totalTransactions) * 100).toFixed(2)) : 0;

    const anomaliesByCategory = anomalies.reduce((acc, t) => {
        const cat = normalizeCategory(t);
        const current = Object.hasOwn(acc, cat) ? acc[cat] : 0;
        acc[cat] = current + 1;
        return acc;
    }, Object.create(null));

    return {
        totalTransactions,
        anomalyCount,
        anomalyRate,
        anomalies,
        anomaliesByCategory,
    };
}
