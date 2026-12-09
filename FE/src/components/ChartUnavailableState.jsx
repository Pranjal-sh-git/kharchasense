export default function ChartUnavailableState({ message = 'Server connection lost. Unable to load chart data.' }) {
    return (
        <div className="chart-unavailable-state">
            <span className="chart-unavailable-icon" aria-hidden="true">⚠️</span>
            <p className="chart-unavailable-title">Chart Data Unavailable</p>
            <p className="chart-unavailable-desc">{message}</p>
        </div>
    );
}
