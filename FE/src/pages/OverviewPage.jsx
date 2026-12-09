import { useTransactions } from '../context/TransactionContext';
import { formatCurrency } from '../utils/formatters';
import { generateDashboardSummary } from '../utils/analytics';
import { countAnomalies } from '../utils/anomaly';
import OverviewMetricCards from '../components/OverviewMetricCards';
import DailySpendingChart from '../components/DailySpendingChart';
import CategoryBreakdownChart from '../components/CategoryBreakdownChart';
import RecurringComparisonCard from '../components/RecurringComparisonCard';
import MonthlySummaryCard from '../components/MonthlySummaryCard';
import RecentTransactionsPanel from '../components/RecentTransactionsPanel';

export default function OverviewPage() {
    const {
        dateFilteredTransactions,
        analyzedTransactions,
        backendData,
        isAnalyticsLoading,
        connectionStatus,
        unavailableError,
    } = useTransactions();

    const isUnavailable = Boolean(unavailableError && !connectionStatus.isInMemory);
    const isChartUnavailable = Boolean(unavailableError);
    const chartUnavailableMsg = connectionStatus.isInMemory
        ? 'Server connection lost. Charts cannot be generated from live MongoDB data.'
        : 'Unable to connect to backend server. Verify server is running on port 5000.';

    let totalExpensesText, totalTxCount, anomalyCount, highestCategory, recurringTotal, recurringCount;

    if (backendData) {
        const { summary, recurring, anomalies, anomalySummary } = backendData;
        const backendAnomalyList = anomalies?.anomalies || [];

        totalExpensesText = formatCurrency(summary?.totalExpenses ?? summary?.totalSpending ?? 0);
        totalTxCount = summary?.totalTransactions ?? summary?.transactionCount ?? 0;
        anomalyCount = anomalySummary?.anomalyCount ?? backendAnomalyList.length;
        highestCategory = summary?.highestSpendingCategory ?? '--';
        recurringTotal = Number(recurring?.recurring?.total ?? recurring?.recurringSpend ?? 0);
        recurringCount = Number(recurring?.recurring?.count ?? recurring?.recurringCount ?? 0);
    } else {
        const summary = generateDashboardSummary(dateFilteredTransactions);
        const recTxs = dateFilteredTransactions.filter((t) => Boolean(t.recurring));

        totalExpensesText = formatCurrency(summary.totalExpenses);
        totalTxCount = summary.totalTransactions;
        anomalyCount = countAnomalies(analyzedTransactions);
        highestCategory = summary.highestSpendingCategory ?? '--';
        recurringTotal = recTxs.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        recurringCount = recTxs.length;
    }

    return (
        <section
            id="section-overview"
            className="page-section page-section--active"
            data-section="overview"
            aria-label="Overview dashboard"
        >
            {/* Metric Cards Row */}
            <OverviewMetricCards
                totalExpenses={totalExpensesText}
                totalTransactions={totalTxCount}
                anomaliesDetected={anomalyCount}
                highestCategory={highestCategory}
                recurringTotal={recurringTotal}
                recurringCount={recurringCount}
                transactions={dateFilteredTransactions}
                isUnavailable={isUnavailable}
                isLoading={isAnalyticsLoading}
            />

            {/* Asymmetric Dashboard Grid */}
            <div className="overview-dashboard-grid">
                {/* Left Column */}
                <div className="overview-left-column">
                    {/* Row 1: Daily Spending Trend + Category Breakdown */}
                    <div className="overview-left-row-1">
                        <div className="chart-card chart-card--wide">
                            <div className="chart-card-header">
                                <h2 className="chart-card-title">Daily Spending Trend</h2>
                                <span className="chart-card-desc">Spending activity over time</span>
                            </div>
                            <div id="daily-chart-container" className="chart-body">
                                <DailySpendingChart
                                    canvasId="daily-chart-container-canvas"
                                    data={backendData?.trends || dateFilteredTransactions}
                                    unavailableMessage={isChartUnavailable ? chartUnavailableMsg : null}
                                />
                            </div>
                        </div>

                        <div className="chart-card">
                            <div className="chart-card-header">
                                <h2 className="chart-card-title">Category Breakdown</h2>
                                <span className="chart-card-desc">Distribution across categories</span>
                            </div>
                            <div id="category-chart-container" className="chart-body">
                                <CategoryBreakdownChart
                                    canvasId="category-chart-container-canvas"
                                    data={backendData?.categories || dateFilteredTransactions}
                                    type="doughnut"
                                    unavailableMessage={isChartUnavailable ? chartUnavailableMsg : null}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Recurring vs One-off + Monthly Summary */}
                    <div className="overview-left-row-2">
                        <RecurringComparisonCard
                            transactions={dateFilteredTransactions}
                            backendRecurring={backendData?.recurring}
                            isUnavailable={isUnavailable}
                        />
                        <MonthlySummaryCard
                            transactions={dateFilteredTransactions}
                            backendSummary={backendData?.summary}
                            backendAnomalySummary={backendData?.anomalySummary}
                            isUnavailable={isUnavailable}
                        />
                    </div>
                </div>

                {/* Right Column */}
                <div className="overview-right-column">
                    <RecentTransactionsPanel
                        analyzedTransactions={analyzedTransactions}
                        isUnavailable={isUnavailable}
                    />
                </div>
            </div>
        </section>
    );
}
