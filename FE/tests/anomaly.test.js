import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    ANOMALY_Z_THRESHOLD,
    MIN_BASELINE_COUNT,
    calculateMean,
    calculateStandardDeviation,
    calculateZScore,
    groupByCategory,
    calculateCategoryStats,
    detectAnomalies,
    countAnomalies,
    getAnomalySummary,
} from '../src/utils/anomaly.js';

describe('Anomaly Detection Utilities - Constants & Statistical Helpers', () => {
    it('preserves default threshold of 2 and minimum baseline count of 3', () => {
        assert.strictEqual(ANOMALY_Z_THRESHOLD, 2);
        assert.strictEqual(MIN_BASELINE_COUNT, 3);
    });

    it('calculateMean handles empty, invalid, negative, and decimal values', () => {
        assert.strictEqual(calculateMean([]), 0);
        assert.strictEqual(calculateMean(null), 0);
        assert.strictEqual(calculateMean(undefined), 0);
        assert.strictEqual(calculateMean('invalid'), 0);
        assert.strictEqual(calculateMean([null, undefined, NaN, Infinity, Symbol('x'), true, false, 'abc']), 0);

        assert.strictEqual(calculateMean([10, 20, 30]), 20);
        assert.strictEqual(calculateMean([-10, -20, 30]), 0);
        assert.strictEqual(calculateMean([-12.5, -2.5]), -7.5);
        assert.ok(Math.abs(calculateMean([10.25, 20.5, 30.75]) - 20.5) < 1e-10);
        assert.strictEqual(calculateMean([10, null, '20', Symbol('s'), true, 30]), 20);
    });

    it('calculateStandardDeviation handles empty, single, identical, negative, and decimal values', () => {
        assert.strictEqual(calculateStandardDeviation([]), 0);
        assert.strictEqual(calculateStandardDeviation(null), 0);
        assert.strictEqual(calculateStandardDeviation([42]), 0);
        assert.strictEqual(calculateStandardDeviation([10, null, 'bad']), 0);
        assert.strictEqual(calculateStandardDeviation([25, 25, 25, 25]), 0);

        // Population std dev of [10, 20, 30] = sqrt((100 + 0 + 100) / 3)
        assert.ok(Math.abs(calculateStandardDeviation([10, 20, 30]) - Math.sqrt(200 / 3)) < 1e-10);
        // Negative & decimal values: [-1.5, 1.5] -> mean 0, variance 2.25, stdDev 1.5
        assert.strictEqual(calculateStandardDeviation([-1.5, 1.5]), 1.5);
    });

    it('calculateZScore handles zero stdDev, invalid inputs, and valid calculations', () => {
        assert.strictEqual(calculateZScore(100, 50, 0), 0);
        assert.strictEqual(calculateZScore(100, 50, null), 0);
        assert.strictEqual(calculateZScore(100, 50, undefined), 0);
        assert.strictEqual(calculateZScore(100, 50, Symbol('s')), 0);
        assert.strictEqual(calculateZScore(100, 50, true), 0);
        assert.strictEqual(calculateZScore(100, 50, NaN), 0);
        assert.strictEqual(calculateZScore(100, 50, Infinity), 0);
        assert.strictEqual(calculateZScore(null, 50, 10), 0);
        assert.strictEqual(calculateZScore(100, undefined, 10), 0);
        assert.strictEqual(calculateZScore(Symbol('v'), 50, 10), 0);
        assert.strictEqual(calculateZScore(100, false, 10), 0);
        assert.strictEqual(calculateZScore('bad', 50, 10), 0);

        assert.strictEqual(calculateZScore(70, 50, 10), 2);
        assert.strictEqual(calculateZScore(30, 50, 10), -2);
        assert.strictEqual(calculateZScore(-15, -5, 5), -2);
        assert.ok(Math.abs(calculateZScore(12.5, 10, 1.25) - 2) < 1e-10);
    });
});

describe('Category Grouping & Stats - Normalization & Special Keys', () => {
    it('groupByCategory handles empty, non-object entries, and normalizes whitespace/missing categories', () => {
        assert.deepStrictEqual(groupByCategory([]), {});
        assert.deepStrictEqual(groupByCategory(null), {});
        assert.deepStrictEqual(groupByCategory([null, undefined, 'str', 123, ['nested']]), {});

        const txs = [
            { id: '1', amount: 10, category: '  Food  ' },
            { id: '2', amount: 20, category: '' },
            { id: '3', amount: 30, category: '   ' },
            { id: '4', amount: 40, category: null },
            { id: '5', amount: 50, category: 123 },
        ];
        const grouped = groupByCategory(txs);
        assert.deepStrictEqual(Object.keys(grouped).sort(), ['Food', 'Uncategorized']);
        assert.strictEqual(grouped['Food'].length, 1);
        assert.strictEqual(grouped['Uncategorized'].length, 4);
    });

    it('groupByCategory and calculateCategoryStats safely handle __proto__, constructor, and toString', () => {
        const txs = [
            { id: '1', amount: 50.25, category: '__proto__' },
            { id: '2', amount: 49.75, category: ' __proto__ ' },
            { id: '3', amount: 30, category: 'constructor' },
            { id: '4', amount: 20, category: 'toString' },
            { id: '5', amount: 100, category: 'Food' },
            { id: '6', amount: 'invalid', category: 'Food' },
        ];

        const grouped = groupByCategory(txs);
        assert.deepStrictEqual(
            Object.keys(grouped).sort(),
            ['Food', '__proto__', 'constructor', 'toString'].sort()
        );
        assert.strictEqual(Object.hasOwn(grouped, '__proto__'), true);
        assert.strictEqual(Object.hasOwn(grouped, 'constructor'), true);
        assert.strictEqual(Object.hasOwn(grouped, 'toString'), true);
        assert.strictEqual(grouped['__proto__'].length, 2);
        assert.strictEqual(grouped['constructor'].length, 1);
        assert.strictEqual(grouped['toString'].length, 1);

        const stats = calculateCategoryStats(txs);
        assert.deepStrictEqual(
            Object.keys(stats).sort(),
            ['Food', '__proto__', 'constructor', 'toString'].sort()
        );
        assert.strictEqual(stats['__proto__'].count, 2);
        assert.strictEqual(stats['__proto__'].total, 100);
        assert.strictEqual(stats['__proto__'].mean, 50);
        assert.strictEqual(stats['__proto__'].standardDeviation, 0.25);

        assert.strictEqual(stats['constructor'].count, 1);
        assert.strictEqual(stats['constructor'].total, 30);
        assert.strictEqual(stats['toString'].count, 1);
        assert.strictEqual(stats['toString'].total, 20);
        assert.strictEqual(stats['Food'].count, 1);
        assert.strictEqual(stats['Food'].total, 100);

        assert.strictEqual(Object.prototype.total, undefined);
        assert.strictEqual(Object.prototype.count, undefined);
    });

    it('calculateCategoryStats handles empty arrays', () => {
        assert.deepStrictEqual(calculateCategoryStats([]), {});
        assert.deepStrictEqual(calculateCategoryStats(null), {});
    });
});

describe('Anomaly Detection - Leave-One-Out, Edge Cases, and Outliers', () => {
    it('handles empty inputs and invalid transaction objects/amounts', () => {
        assert.deepStrictEqual(detectAnomalies([]), []);
        assert.deepStrictEqual(detectAnomalies(null), []);

        const txs = [
            null,
            ['array-entry'],
            { id: '1', amount: null, category: 'Food' },
            { id: '2', amount: undefined, category: 'Food' },
            { id: '3', amount: Symbol('s'), category: 'Food' },
            { id: '4', amount: false, category: 'Food' },
            { id: '5', amount: 'not-a-number', category: 'Food' },
            { id: '6', amount: Infinity, category: 'Food' },
        ];
        const result = detectAnomalies(txs);
        assert.strictEqual(result.length, txs.length);
        for (const item of result) {
            assert.strictEqual(item.isAnomaly, false);
            assert.strictEqual(item.zScore, 0);
            assert.strictEqual(item.categoryMean, 0);
            assert.strictEqual(item.categoryStandardDeviation, 0);
            assert.strictEqual(item.anomalyReason, null);
        }
    });

    it('never flags single-transaction or small category datasets (< 3 peer baseline items)', () => {
        const single = [{ id: '1', amount: 5000, category: 'Luxury' }];
        const singleResult = detectAnomalies(single);
        assert.strictEqual(singleResult[0].isAnomaly, false);
        assert.strictEqual(singleResult[0].zScore, 0);
        assert.strictEqual(singleResult[0].categoryMean, 5000);
        assert.strictEqual(singleResult[0].categoryStandardDeviation, 0);

        const small = [
            { id: '1', amount: 20, category: 'Food' },
            { id: '2', amount: 25, category: 'Food' },
            { id: '3', amount: 5000, category: 'Food' },
        ];
        const smallResult = detectAnomalies(small);
        assert.strictEqual(smallResult.length, 3);
        for (const tx of smallResult) {
            assert.strictEqual(tx.isAnomaly, false);
            assert.strictEqual(tx.zScore, 0);
            assert.strictEqual(tx.categoryStandardDeviation, 0);
            assert.strictEqual(tx.anomalyReason, null);
        }
    });

    it('handles identical amounts and zero-variance baselines safely without division by zero', () => {
        const identical = [
            { id: '1', amount: 199, category: 'Subscriptions' },
            { id: '2', amount: 199, category: 'Subscriptions' },
            { id: '3', amount: 199, category: 'Subscriptions' },
            { id: '4', amount: 199, category: 'Subscriptions' },
        ];
        const identicalResult = detectAnomalies(identical);
        for (const tx of identicalResult) {
            assert.strictEqual(tx.isAnomaly, false);
            assert.strictEqual(tx.zScore, 0);
            assert.strictEqual(tx.categoryMean, 199);
            assert.strictEqual(tx.categoryStandardDeviation, 0);
        }

        // 3 identical peers of 100 + 1 spike of 500: peer baseline [100, 100, 100] has stdDev 0
        const zeroVarPeers = [
            { id: '1', amount: 100, category: 'Fixed' },
            { id: '2', amount: 100, category: 'Fixed' },
            { id: '3', amount: 100, category: 'Fixed' },
            { id: '4', amount: 500, category: 'Fixed' },
        ];
        const zeroVarResult = detectAnomalies(zeroVarPeers);
        const spike = zeroVarResult.find((t) => t.id === '4');
        assert.strictEqual(spike.isAnomaly, false);
        assert.strictEqual(spike.zScore, 0);
        assert.strictEqual(spike.categoryMean, 100);
        assert.strictEqual(spike.categoryStandardDeviation, 0);
    });

    it('detects outlier via leave-one-out that would be masked by same-dataset Z-score', () => {
        // Under same-dataset Z-score on [100, 105, 110, 500]:
        //   whole mean = 203.75, whole stdDev ≈ 171.08 => Z(500) ≈ 1.73 < 2 (masked!)
        // Under leave-one-out:
        //   for 500, peer baseline is [100, 105, 110] (mean 105, stdDev ≈ 4.08) => Z ≈ +96.75 >= 2 (flagged!)
        const txs = [
            { id: '1', amount: 100, category: 'Groceries' },
            { id: '2', amount: 105, category: 'Groceries' },
            { id: '3', amount: 110, category: 'Groceries' },
            { id: '4', amount: 500, category: 'Groceries' },
        ];

        const analyzed = detectAnomalies(txs);
        const flagged = analyzed.filter((t) => t.isAnomaly);
        assert.strictEqual(flagged.length, 1);
        assert.strictEqual(flagged[0].id, '4');
        assert.strictEqual(flagged[0].categoryMean, 105);
        assert.strictEqual(flagged[0].categoryStandardDeviation, 4.08);
        assert.ok(flagged[0].zScore > 90);
        assert.match(flagged[0].anomalyReason, /Unusually higher expense for "Groceries"/);

        for (const normal of analyzed.filter((t) => t.id !== '4')) {
            assert.strictEqual(normal.isAnomaly, false);
            assert.strictEqual(normal.anomalyReason, null);
        }
    });

    it('flags clearly unusual high and low decimal/negative expenses accurately', () => {
        const txs = [
            { id: '1', amount: 50.00, category: 'Dining' },
            { id: '2', amount: 52.50, category: 'Dining' },
            { id: '3', amount: 47.50, category: 'Dining' },
            { id: '4', amount: 50.00, category: 'Dining' },
            { id: '5', amount: 10.00, category: 'Dining' },
        ];
        // For id '5' (10.00), peers are [50, 52.5, 47.5, 50] => mean = 50, stdDev = sqrt((0 + 6.25 + 6.25 + 0)/4) = 1.7677...
        // Z = (10 - 50) / 1.7677... ≈ -22.63
        const analyzed = detectAnomalies(txs);
        const lowOutlier = analyzed.find((t) => t.id === '5');
        assert.strictEqual(lowOutlier.isAnomaly, true);
        assert.ok(lowOutlier.zScore < -20);
        assert.match(lowOutlier.anomalyReason, /Unusually lower expense for "Dining"/);

        // Negative values behave deterministically as well
        const negativeTxs = [
            { id: 'n1', amount: -100, category: 'Refunds' },
            { id: 'n2', amount: -102, category: 'Refunds' },
            { id: 'n3', amount: -98, category: 'Refunds' },
            { id: 'n4', amount: -100, category: 'Refunds' },
            { id: 'n5', amount: -500, category: 'Refunds' },
        ];
        const analyzedNeg = detectAnomalies(negativeTxs);
        const negOutlier = analyzedNeg.find((t) => t.id === 'n5');
        assert.strictEqual(negOutlier.isAnomaly, true);
        assert.ok(negOutlier.zScore < -2);
    });

    it('countAnomalies and getAnomalySummary handle special keys, empty arrays, and pre-analyzed input', () => {
        assert.strictEqual(countAnomalies([]), 0);
        assert.strictEqual(countAnomalies(null), 0);

        const emptySummary = getAnomalySummary([]);
        assert.deepStrictEqual(emptySummary, {
            totalTransactions: 0,
            anomalyCount: 0,
            anomalyRate: 0,
            anomalies: [],
            anomaliesByCategory: {},
        });

        const specialTxs = [
            // __proto__ category (1 outlier)
            { id: 'p1', amount: 10, category: '__proto__' },
            { id: 'p2', amount: 12, category: ' __proto__ ' },
            { id: 'p3', amount: 14, category: '__proto__' },
            { id: 'p4', amount: 100, category: '__proto__' },
            // constructor category (1 outlier)
            { id: 'c1', amount: 20, category: 'constructor' },
            { id: 'c2', amount: 22, category: 'constructor' },
            { id: 'c3', amount: 24, category: 'constructor' },
            { id: 'c4', amount: 200, category: 'constructor' },
            // toString category (1 outlier)
            { id: 't1', amount: 30, category: 'toString' },
            { id: 't2', amount: 32, category: 'toString' },
            { id: 't3', amount: 34, category: 'toString' },
            { id: 't4', amount: 300, category: 'toString' },
            // Normal Food category (no outlier: every item has |Z| < 2 under leave-one-out)
            { id: 'f1', amount: 50, category: 'Food' },
            { id: 'f2', amount: 50, category: 'Food' },
            { id: 'f3', amount: 55, category: 'Food' },
            { id: 'f4', amount: 60, category: 'Food' },
            { id: 'f5', amount: 60, category: 'Food' },
        ];

        assert.strictEqual(countAnomalies(specialTxs), 3);
        const preAnalyzed = detectAnomalies(specialTxs);
        assert.strictEqual(countAnomalies(preAnalyzed), 3);

        const summary = getAnomalySummary(specialTxs);
        assert.strictEqual(summary.totalTransactions, 17);
        assert.strictEqual(summary.anomalyCount, 3);
        assert.strictEqual(summary.anomalyRate, 17.65);
        assert.strictEqual(summary.anomalies.length, 3);
        assert.deepStrictEqual(
            Object.keys(summary.anomaliesByCategory).sort(),
            ['__proto__', 'constructor', 'toString'].sort()
        );
        assert.strictEqual(Object.hasOwn(summary.anomaliesByCategory, '__proto__'), true);
        assert.strictEqual(Object.hasOwn(summary.anomaliesByCategory, 'constructor'), true);
        assert.strictEqual(Object.hasOwn(summary.anomaliesByCategory, 'toString'), true);
        assert.strictEqual(summary.anomaliesByCategory['__proto__'], 1);
        assert.strictEqual(summary.anomaliesByCategory['constructor'], 1);
        assert.strictEqual(summary.anomaliesByCategory['toString'], 1);

        // Verify JSON serialization round-trip preserves special category keys
        const parsed = JSON.parse(JSON.stringify(summary));
        assert.strictEqual(Object.hasOwn(parsed.anomaliesByCategory, '__proto__'), true);
        assert.strictEqual(parsed.anomaliesByCategory['__proto__'], 1);
        assert.strictEqual(parsed.anomaliesByCategory['constructor'], 1);
        assert.strictEqual(parsed.anomaliesByCategory['toString'], 1);

        assert.strictEqual(Object.prototype.total, undefined);
        assert.strictEqual(Object.prototype.count, undefined);
    });
});
