import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { normalizeDailyData } from '../utils/analytics';
import { formatCurrency } from '../utils/formatters';
import ChartUnavailableState from './ChartUnavailableState';

export default function DailySpendingChart({ canvasId, data, unavailableMessage = null }) {
    const canvasRef = useRef(null);
    const chartInstanceRef = useRef(null);

    useEffect(() => {
        if (unavailableMessage) {
            if (chartInstanceRef.current) {
                chartInstanceRef.current.destroy();
                chartInstanceRef.current = null;
            }
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;

        const normalized = normalizeDailyData(data);

        if (chartInstanceRef.current) {
            chartInstanceRef.current.destroy();
            chartInstanceRef.current = null;
        }
        const existingChart = Chart.getChart(canvas);
        if (existingChart) {
            existingChart.destroy();
        }

        chartInstanceRef.current = new Chart(canvas, {
            type: 'line',
            data: {
                labels: normalized.labels,
                datasets: [
                    {
                        label: 'Daily Spending',
                        data: normalized.data,
                        borderColor: '#5BC236',
                        backgroundColor: 'rgba(91, 194, 54, 0.12)',
                        borderWidth: 3,
                        tension: 0.35,
                        fill: true,
                        pointBackgroundColor: '#ffffff',
                        pointBorderColor: '#5BC236',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 7,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (val) => formatCurrency(val),
                        },
                    },
                },
                plugins: {
                    legend: {
                        display: false,
                    },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => {
                                const val = ctx.raw || 0;
                                return ` Spending: ${formatCurrency(val)}`;
                            },
                        },
                    },
                },
            },
        });

        return () => {
            if (chartInstanceRef.current) {
                chartInstanceRef.current.destroy();
                chartInstanceRef.current = null;
            }
        };
    }, [data, unavailableMessage]);

    if (unavailableMessage) {
        return <ChartUnavailableState message={unavailableMessage} />;
    }

    return <canvas ref={canvasRef} id={canvasId}></canvas>;
}
