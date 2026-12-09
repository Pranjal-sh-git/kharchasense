import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { normalizeCategoryData } from '../utils/analytics';
import { formatCurrency } from '../utils/formatters';
import { CHART_PALETTE } from '../constants/chartPalette';
import ChartUnavailableState from './ChartUnavailableState';

export default function CategoryBreakdownChart({ canvasId, data, type = 'doughnut', unavailableMessage = null }) {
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

        const normalized = normalizeCategoryData(data);
        const isBar = type === 'bar';
        const backgroundColors = normalized.labels.map((_, i) => CHART_PALETTE[i % CHART_PALETTE.length]);

        if (chartInstanceRef.current) {
            chartInstanceRef.current.destroy();
            chartInstanceRef.current = null;
        }
        const existingChart = Chart.getChart(canvas);
        if (existingChart) {
            existingChart.destroy();
        }

        chartInstanceRef.current = new Chart(canvas, {
            type,
            data: {
                labels: normalized.labels,
                datasets: [
                    {
                        label: 'Spending by Category',
                        data: normalized.data,
                        backgroundColor: backgroundColors,
                        borderColor: isBar ? 'transparent' : '#ffffff',
                        borderWidth: isBar ? 0 : 2,
                        borderRadius: isBar ? 8 : 0,
                        borderSkipped: false,
                        maxBarThickness: isBar ? 22 : undefined,
                        hoverOffset: isBar ? 0 : 4,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: isBar ? 'y' : 'x',
                layout: {
                    padding: isBar ? { right: 16, left: 4, top: 4, bottom: 4 } : { top: 4, bottom: 4 },
                },
                plugins: {
                    legend: {
                        display: !isBar,
                        position: 'bottom',
                        labels: {
                            boxWidth: 10,
                            boxHeight: 10,
                            padding: 12,
                            font: { size: 11, weight: 600, family: 'Inter, system-ui, sans-serif' },
                        },
                    },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => {
                                const val = ctx.raw || 0;
                                return ` ${ctx.label}: ${formatCurrency(val)}`;
                            },
                        },
                    },
                },
                scales: isBar
                    ? {
                          x: {
                              beginAtZero: true,
                              grid: { color: '#f1f4f6', drawBorder: false },
                              ticks: {
                                  font: { size: 10, family: 'Inter, system-ui, sans-serif' },
                                  maxRotation: 0,
                                  autoSkip: true,
                                  maxTicksLimit: 5,
                                  callback: (v) => formatCurrency(v),
                              },
                          },
                          y: {
                              grid: { display: false, drawBorder: false },
                              ticks: {
                                  font: { size: 11, weight: 600, family: 'Inter, system-ui, sans-serif' },
                                  color: '#475569',
                              },
                          },
                      }
                    : undefined,
            },
        });

        return () => {
            if (chartInstanceRef.current) {
                chartInstanceRef.current.destroy();
                chartInstanceRef.current = null;
            }
        };
    }, [data, type, unavailableMessage]);

    if (unavailableMessage) {
        return <ChartUnavailableState message={unavailableMessage} />;
    }

    return <canvas ref={canvasRef} id={canvasId}></canvas>;
}
