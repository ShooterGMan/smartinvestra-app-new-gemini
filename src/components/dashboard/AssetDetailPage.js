import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatCurrency } from '../../utils/formatters';

// --- NEW: A more robust and defensive version of the TickerWidget ---
const TickerWidget = ({ symbol, name }) => {
    const container = React.useRef(null);

    const getTradingViewSymbol = (s) => {
        if (!s) return null;
        if (s.includes('.NS')) {
            return `NSE:${s.replace('.NS', '')}`;
        }
        if (s.includes('.BO')) {
            return `BSE:${s.replace('.BO', '')}`;
        }
        return s;
    };

    const tradingViewSymbol = getTradingViewSymbol(symbol);

    useEffect(() => {
        if (!tradingViewSymbol || !container.current) {
            return;
        }
        
        // Ensure the container is empty before creating a new widget
        container.current.innerHTML = '';

        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = JSON.stringify({
            // Use the format [["Display Name", "TICKER"], ...]
            "symbols": [[name, tradingViewSymbol]],
            "chartOnly": false, "width": "100%", "height": "100%", "locale": "en",
            "colorTheme": "dark", "autosize": true, "showVolume": false, "showMA": false,
            "hideDateRanges": false, "hideMarketStatus": false, "hideSymbolLogo": false,
            "scalePosition": "right", "scaleMode": "Normal", "fontFamily": "inherit",
            "fontSize": "12", "noTimeScale": false, "valuesTracking": "1",
            "changeMode": "price-and-percent", "chartType": "area",
            "backgroundColor": "rgba(0,0,0,0)", "lineColor": "#2962FF",
            "topColor": "rgba(41, 98, 255, 0.3)", "bottomColor": "rgba(41, 98, 255, 0)"
        });
        
        container.current.appendChild(script);

        // Cleanup function to remove the script when the component unmounts or symbol changes
        return () => {
            if (container.current) {
                container.current.innerHTML = '';
            }
        };
    }, [tradingViewSymbol, name]); // Depend on both symbol and name

    if (!tradingViewSymbol) {
        return <div className="flex items-center justify-center h-full text-gray-500">Invalid symbol format for chart.</div>;
    }

    return (
        <div className="tradingview-widget-container" ref={container} style={{ height: "100%", width: "100%" }}>
            <div className="tradingview-widget-container__widget" style={{ height: 'calc(100% - 32px)'}}></div>
        </div>
    );
};


const AssetDetailPage = ({ user }) => {
    const { symbol } = useParams();
    const { portfolio } = usePortfolio();
    const [assetInfo, setAssetInfo] = useState(null);
    const [loading, setLoading] = useState(true);

    const holdingInPortfolio = portfolio.holdings.find(h => h.symbol === symbol);
    const transactions = portfolio.transactions.filter(t => t.symbol === symbol);

    useEffect(() => {
        if (holdingInPortfolio) {
            setAssetInfo({ name: holdingInPortfolio.name, symbol: holdingInPortfolio.symbol, assetType: holdingInPortfolio.assetType });
            setLoading(false);
        } else {
            setAssetInfo({ name: symbol, symbol: symbol, assetType: 'stock' });
            setLoading(false);
        }
    }, [symbol, holdingInPortfolio]);

    if (loading) { return <div className="p-8 text-center text-gray-400">Loading asset data...</div>; }
    if (!assetInfo) { return <div>Asset not found.</div> }
    
    const pnlPercentage = holdingInPortfolio ? (holdingInPortfolio.totalCost > 0 ? (holdingInPortfolio.pnl / holdingInPortfolio.totalCost) * 100 : 0) : 0;

    return (
        <div className="w-full px-6 py-8">
            <div className="mb-8">
                <Link to="/dashboard" className="text-sm text-blue-400 hover:underline">&larr; Back to Dashboard</Link>
                <h1 className="text-4xl font-bold text-white mt-2">{assetInfo.name}</h1>
                <p className="text-lg text-gray-400">{assetInfo.symbol}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    {assetInfo.assetType === 'stock' ? (
                        <div className="card h-96 mb-8">
                            <TickerWidget symbol={assetInfo.symbol} name={assetInfo.name} />
                        </div>
                    ) : (
                        <div className="card h-96 mb-8 flex items-center justify-center">
                            <p className="text-gray-400">No chart available for this asset type.</p>
                        </div>
                    )}
                    
                    {holdingInPortfolio && transactions.length > 0 && (
                         <div>
                            <h2 className="text-2xl font-semibold text-white mb-4">Your Transaction History</h2>
                            <div className="card">
                                <table className="w-full text-left">
                                    <thead className="border-b border-gray-700 bg-gray-800">
                                        <tr>
                                            <th className="p-4 font-semibold">Date</th>
                                            <th className="p-4 font-semibold">Type</th>
                                            <th className="p-4 font-semibold text-right">Qty</th>
                                            <th className="p-4 font-semibold text-right">Price</th>
                                            <th className="p-4 font-semibold text-right">Total Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.map(tx => (
                                            <tr key={tx.id} className="border-b border-gray-700 last:border-b-0">
                                                <td className="p-3 text-sm">{tx.date?.seconds ? new Date(tx.date.seconds * 1000).toLocaleDateString() : '...'}</td>
                                                <td className={`p-3 text-sm capitalize font-semibold ${tx.type === 'buy' ? 'text-green-400' : 'text-red-400'}`}>{tx.type}</td>
                                                <td className="p-3 text-sm text-right">{tx.quantity.toFixed(4)}</td>
                                                <td className="p-3 text-sm text-right">{formatCurrency(tx.price)}</td>
                                                <td className="p-3 text-sm text-right font-semibold">{formatCurrency(tx.quantity * tx.price)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                         </div>
                    )}
                </div>

                <div className="lg:col-span-1">
                    {holdingInPortfolio ? (
                        <div className="card p-6 space-y-4">
                            <h2 className="text-2xl font-semibold text-white">Your Stats</h2>
                            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                <span className="text-gray-400">Current Value</span>
                                <span className="font-semibold text-white">{formatCurrency(holdingInPortfolio.currentValue)}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                <span className="text-gray-400">Total Invested</span>
                                <span className="font-semibold text-white">{formatCurrency(holdingInPortfolio.totalCost)}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                <span className="text-gray-400">Quantity</span>
                                <span className="font-semibold text-white">{holdingInPortfolio.quantity.toFixed(4)}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                <span className="text-gray-400">Average Price</span>
                                <span className="font-semibold text-white">{formatCurrency(holdingInPortfolio.purchasePrice)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Overall P&L</span>
                                <span className={`font-bold text-lg ${holdingInPortfolio.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    {formatCurrency(holdingInPortfolio.pnl)} ({pnlPercentage.toFixed(2)}%)
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="card p-6 space-y-4 text-center">
                             <h2 className="text-xl font-semibold text-white">You do not own this asset.</h2>
                             <p className="text-gray-400 text-sm">Add it to your portfolio from the Admin Panel or add it to your watchlist.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AssetDetailPage;