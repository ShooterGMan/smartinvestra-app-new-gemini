import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatCurrency } from '../../utils/formatters';
import SummaryCharts from './SummaryCharts';
import { Link } from 'react-router-dom';

const PortfolioPage = ({ user }) => {
    const { portfolio, loading, error } = usePortfolio();

    if (loading) { /* ... loading state is the same ... */ }
    if (error) { /* ... error state is the same ... */ }

    if (!portfolio.holdings || portfolio.holdings.length === 0) {
        return (
            <div>
                <h1 className="text-3xl font-bold text-white">Your Portfolio</h1>
                <div className="mt-8 card p-8 text-center text-gray-400">
                    <p>You don't have any holdings yet.</p>
                    <p className="text-sm mt-2">You can add transactions via the Admin Panel.</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Your Portfolio</h1>
            
            <div className="mt-8 h-96">
                <SummaryCharts holdings={portfolio.holdings} />
            </div>

            <div className="mt-8 card overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-700 bg-gray-800">
                        <tr>
                            <th className="p-4 font-semibold">Instrument</th>
                            <th className="p-4 font-semibold text-center">Type</th>
                            <th className="p-4 font-semibold text-right">Qty.</th>
                            <th className="p-4 font-semibold text-right">Avg. Price</th>
                            <th className="p-4 font-semibold text-right">Current Price (LTP)</th>
                            <th className="p-4 font-semibold text-right">Invested Value</th>
                            <th className="p-4 font-semibold text-right">Current Value</th>
                            <th className="p-4 font-semibold text-right">Overall P&L</th>
                        </tr>
                    </thead>
                    <tbody>
                        {portfolio.holdings.map(holding => {
                            const isProfit = holding.pnl >= 0;
                            const pnlPercentage = holding.totalCost > 0 ? (holding.pnl / holding.totalCost) * 100 : 0;

                            return (
                                <tr key={holding.symbol + holding.name} className="border-b border-gray-700 last:border-b-0 hover:bg-gray-800/50">
                                    <td className="p-4 font-medium">
                                        <Link to={`/asset/${holding.symbol}`} className="hover:underline text-blue-400">
                                        <div>{holding.name}</div>
                                        </Link>
                                        <div className="text-xs text-gray-400">{holding.symbol}</div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className="text-xs font-semibold bg-gray-700 px-2 py-1 rounded-full capitalize">
                                            {holding.assetType.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">{holding.quantity.toFixed(4)}</td>
                                    <td className="p-4 text-right">{formatCurrency(holding.purchasePrice)}</td>
                                    <td className="p-4 text-right">{formatCurrency(holding.ltp)}</td>
                                    <td className="p-4 text-right">{formatCurrency(holding.totalCost)}</td>
                                    <td className="p-4 text-right font-semibold">{formatCurrency(holding.currentValue)}</td>
                                    <td className={`p-4 font-bold text-right ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                                        <div>{formatCurrency(holding.pnl)}</div>
                                        <div className="text-xs font-normal">({pnlPercentage.toFixed(2)}%)</div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PortfolioPage;