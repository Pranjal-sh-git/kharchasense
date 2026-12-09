import apiClient from './client';

let _currentRequestId = 0;

function buildDateQueryParams(dateRange = {}) {
    const params = {};
    if (dateRange && dateRange.type !== 'all') {
        if (dateRange.startDate) {
            params.from = dateRange.startDate.trim();
        }
        if (dateRange.endDate) {
            params.to = dateRange.endDate.trim();
        }
    }
    return params;
}

function toQueryString(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
            searchParams.append(k, v);
        }
    });
    const qs = searchParams.toString();
    return qs ? `?${qs}` : '';
}

export async function fetchAnalyticsSummary(dateRange) {
    const qs = toQueryString(buildDateQueryParams(dateRange));
    const res = await apiClient.get(`/api/analytics/summary${qs}`);
    return res?.data || null;
}

export async function fetchAnalyticsCategories(dateRange) {
    const qs = toQueryString(buildDateQueryParams(dateRange));
    const res = await apiClient.get(`/api/analytics/categories${qs}`);
    return res?.data || null;
}

export async function fetchAnalyticsTrends(dateRange) {
    const qs = toQueryString(buildDateQueryParams(dateRange));
    const res = await apiClient.get(`/api/analytics/trends${qs}`);
    return res?.data || null;
}

export async function fetchAnalyticsRecurring(dateRange) {
    const qs = toQueryString(buildDateQueryParams(dateRange));
    const res = await apiClient.get(`/api/analytics/recurring${qs}`);
    return res?.data || null;
}

export async function fetchAnomalies(dateRange, flaggedOnly = true) {
    const params = buildDateQueryParams(dateRange);
    params.flaggedOnly = String(Boolean(flaggedOnly));
    const qs = toQueryString(params);
    const res = await apiClient.get(`/api/anomalies${qs}`);
    return res?.data || null;
}

export async function fetchAnomalySummary(dateRange) {
    const qs = toQueryString(buildDateQueryParams(dateRange));
    const res = await apiClient.get(`/api/anomalies/summary${qs}`);
    return res?.data || null;
}

export async function fetchAllDashboardAnalytics(dateRange, authenticated) {
    if (!authenticated) {
        return null;
    }

    const requestId = ++_currentRequestId;

    try {
        const [summary, categories, trends, recurring, anomalies, anomalySummary] = await Promise.all([
            fetchAnalyticsSummary(dateRange),
            fetchAnalyticsCategories(dateRange),
            fetchAnalyticsTrends(dateRange),
            fetchAnalyticsRecurring(dateRange),
            fetchAnomalies(dateRange, true),
            fetchAnomalySummary(dateRange),
        ]);

        if (requestId !== _currentRequestId) {
            return { isCurrent: false };
        }

        return {
            isCurrent: true,
            summary,
            categories,
            trends,
            recurring,
            anomalies,
            anomalySummary,
        };
    } catch (err) {
        if (requestId !== _currentRequestId) {
            return { isCurrent: false };
        }
        throw err;
    }
}
