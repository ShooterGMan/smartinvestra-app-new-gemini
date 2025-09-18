import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { formatCurrency } from '../../utils/formatters';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const SummaryCharts = ({ holdings }) => {
    // A quick console.log to help debug if needed
    // console.log("Data received by SummaryCharts:", holdings);

    const aggregatedData = holdings.reduce((acc, holding) => {
        const type = (holding.assetType || 'other').replace('_', ' ');
        if (!acc[type]) {
            acc[type] = { currentValue: 0, pnl: 0 };
        }
        acc[type].currentValue += Number(holding.currentValue) || 0;
        acc[type].pnl += Number(holding.pnl) || 0;
        return acc;
    }, {});

    const labels = Object.keys(aggregatedData);
    const backgroundColors = [
        'rgba(59, 130, 246, 0.7)',
        'rgba(239, 68, 68, 0.7)',
        'rgba(245, 158, 11, 0.7)',
        'rgba(16, 185, 129, 0.7)',
        'rgba(139, 92, 246, 0.7)',
        'rgba(236, 72, 153, 0.7)',
    ];
    const borderColors = backgroundColors.map(color => color.replace('0.7', '1'));
    
    const totalValue = labels.reduce((sum, label) => sum + aggregatedData[label].currentValue, 0);

    const allocationChartData = {
        labels: labels,
        datasets: [{
            label: 'Allocation',
            data: labels.map(label => aggregatedData[label].currentValue),
            backgroundColor: backgroundColors.slice(0, labels.length),
            borderColor: borderColors.slice(0, labels.length),
            borderWidth: 1,
        }],
    };

    const pnlChartData = {
        labels: labels,
        datasets: [{
            label: 'Profit & Loss',
            data: labels.map(label => aggregatedData[label].pnl),
            backgroundColor: (context) => {
                const value = context.dataset.data[context.dataIndex];
                return value >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)';
            },
        }],
    };

    // --- THIS IS THE MISSING CODE ---
    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => `P&L: ${formatCurrency(context.raw)}`
                }
            }
        },
        scales: {
            x: { ticks: { color: '#9ca3af' } },
            y: { ticks: { callback: (value) => formatCurrency(value), color: '#9ca3af' } }
        }
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top', labels: { color: '#d1d5db' } },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.raw;
                        const percentage = totalValue > 0 ? ((value / totalValue) * 100).toFixed(2) : 0;
                        return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                    }
                }
            }
        }
    };
    // --- END OF MISSING CODE ---

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            <div className="card p-4">
                <h3 className="text-lg font-semibold text-white text-center mb-4">Portfolio Allocation</h3>
                <div className="relative h-64 md:h-80">
                    <Pie data={allocationChartData} options={pieOptions} />
                </div>
            </div>
            <div className="card p-4">
                 <h3 className="text-lg font-semibold text-white text-center mb-4">P&L by Category</h3>
                <div className="relative h-64 md:h-80">
                    <Bar options={barOptions} data={pnlChartData} />
                </div>
            </div>
        </div>
    );
};

export default SummaryCharts;