import { detectAnomalies } from './anomaly';

export function getPreviousPeriodMetrics(transactions, allRawTransactions, dateRange) {
    const activeList = Array.isArray(transactions) ? transactions : [];
    const analyzedCurr = detectAnomalies(activeList);

    const currTotal = activeList.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const currCount = activeList.length;
    const currAnomalies = analyzedCurr.filter((t) => Boolean(t.isAnomaly)).length;

    const isFilteredRange = Boolean(
        dateRange && dateRange.type !== 'all' && (dateRange.startDate || dateRange.endDate)
    );

    let prevData = null;
    let comparisonLabel = 'vs last month';

    if (isFilteredRange) {
        comparisonLabel = 'vs prev period';

        if (dateRange.startDate && dateRange.endDate) {
            const start = new Date(dateRange.startDate);
            const end = new Date(dateRange.endDate);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                const diffMs = end.getTime() - start.getTime();
                const durationDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);

                const prevEnd = new Date(start.getTime() - 24 * 60 * 60 * 1000);
                const prevStart = new Date(prevEnd.getTime() - (durationDays - 1) * 24 * 60 * 60 * 1000);

                const pStartStr = prevStart.toISOString().slice(0, 10);
                const pEndStr = prevEnd.toISOString().slice(0, 10);

                const prevTransactions = (allRawTransactions || []).filter((t) => {
                    if (!t || !t.date) return false;
                    const d = String(t.date).trim();
                    return d >= pStartStr && d <= pEndStr;
                });

                const analyzedPrev = detectAnomalies(prevTransactions);
                prevData = {
                    total: prevTransactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0),
                    count: prevTransactions.length,
                    anomalies: analyzedPrev.filter((t) => Boolean(t.isAnomaly)).length,
                };
            }
        }
    } else {
        comparisonLabel = 'vs last month';
        const analyzed = detectAnomalies(allRawTransactions || []);
        const monthsMap = {};

        analyzed.forEach((t) => {
            if (!t.date) return;
            const d = new Date(t.date);
            if (isNaN(d.getTime())) return;
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!monthsMap[key]) {
                monthsMap[key] = { total: 0, count: 0, anomalies: 0 };
            }
            monthsMap[key].total += Number(t.amount) || 0;
            monthsMap[key].count += 1;
            if (t.isAnomaly) {
                monthsMap[key].anomalies += 1;
            }
        });

        const sortedMonths = Object.keys(monthsMap).sort();
        if (sortedMonths.length > 1) {
            const prevKey = sortedMonths[sortedMonths.length - 2];
            prevData = monthsMap[prevKey];
        }
    }

    let expBadge;
    if (!prevData || prevData.total === 0) {
        expBadge = { text: '0%', cls: 'comp-badge--neutral' };
    } else {
        const diffPct = ((currTotal - prevData.total) / prevData.total) * 100;
        if (Math.abs(diffPct) < 0.1) {
            expBadge = { text: '0%', cls: 'comp-badge--neutral' };
        } else if (diffPct > 0) {
            expBadge = { text: `↑ ${diffPct.toFixed(1)}%`, cls: 'comp-badge--green' };
        } else {
            expBadge = { text: `↓ ${Math.abs(diffPct).toFixed(1)}%`, cls: 'comp-badge--green' };
        }
    }

    let txBadge;
    if (!prevData) {
        txBadge = { text: '0', cls: 'comp-badge--neutral' };
    } else {
        const countDiff = currCount - prevData.count;
        if (countDiff > 0) {
            txBadge = { text: `↑ ${countDiff}`, cls: 'comp-badge--neutral' };
        } else if (countDiff < 0) {
            txBadge = { text: `↓ ${Math.abs(countDiff)}`, cls: 'comp-badge--neutral' };
        } else {
            txBadge = { text: '0', cls: 'comp-badge--neutral' };
        }
    }

    let anomBadge;
    if (currAnomalies === 0) {
        anomBadge = { text: '0', cls: 'comp-badge--neutral' };
    } else if (!prevData) {
        anomBadge = { text: `↑ ${currAnomalies}`, cls: 'comp-badge--danger' };
    } else {
        const anomDiff = currAnomalies - prevData.anomalies;
        if (anomDiff > 0) {
            anomBadge = { text: `↑ ${anomDiff}`, cls: 'comp-badge--danger' };
        } else if (anomDiff < 0) {
            anomBadge = { text: `↓ ${Math.abs(anomDiff)}`, cls: 'comp-badge--green' };
        } else {
            anomBadge = { text: '0', cls: 'comp-badge--neutral' };
        }
    }

    return { expBadge, txBadge, anomBadge, comparisonLabel };
}
