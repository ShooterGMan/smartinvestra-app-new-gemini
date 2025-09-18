import { useState, useEffect } from 'react';
import { db, collection, query, orderBy, getDocs, doc, getDoc, setDoc, serverTimestamp } from '../config/firebase';

// --- THE GLOBAL SWITCH ---
// Set this to true to use fake data and save your API quota.
const USE_MOCK_DATA = true;

const usePortfolioData = (user, portfolioVersion) => {
    const [portfolio, setPortfolio] = useState({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [staticHoldings, setStaticHoldings] = useState(null);
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        const fetchBaseHoldings = async () => {
            if (!user) { setLoading(false); return; }
            setLoading(true); setError(null);
            try {
                const transactionsRef = collection(db, "users", user.uid, "transactions");
                const q = query(transactionsRef, orderBy("date", "asc"));
                const querySnapshot = await getDocs(q);
                const allTransactions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setTransactions(allTransactions.slice().reverse());

                if (allTransactions.length === 0) {
                    setStaticHoldings([]);
                    setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
                    return;
                }
                
                const holdingsMap = allTransactions.reduce((acc, tx) => {
                    const symbol = tx.symbol; const quantity = parseFloat(tx.quantity) || 0; const price = parseFloat(tx.price) || 0; const type = tx.type; const assetType = tx.assetType || 'stock';
                    if (!acc[symbol]) { acc[symbol] = { symbol, name: tx.name || symbol, assetType, totalQuantity: 0, totalCost: 0 }; }
                    if (type === 'buy') { acc[symbol].totalQuantity += quantity; acc[symbol].totalCost += quantity * price; } 
                    else if (type === 'sell') {
                        if (acc[symbol].totalQuantity > 0) {
                            const p = quantity / acc[symbol].totalQuantity; acc[symbol].totalCost -= acc[symbol].totalCost * p;
                        }
                        acc[symbol].totalQuantity -= quantity;
                    }
                    return acc;
                }, {});

                const currentHoldings = Object.values(holdingsMap)
                    .filter(h => h.totalQuantity > 0.0001)
                    .map(h => ({
                        symbol: h.symbol, name: h.name, assetType: h.assetType, quantity: h.totalQuantity,
                        totalCost: h.totalCost, purchasePrice: h.totalCost / h.totalQuantity,
                    }));
                
                setStaticHoldings(currentHoldings);

            } catch (err) { setError(err.message); } 
            finally { setLoading(false); }
        };

        fetchBaseHoldings();
    }, [user, portfolioVersion]);

    useEffect(() => {
        if (staticHoldings === null) return;

        const calculateFinalPortfolio = (priceMap) => {
            const finalCalculatedHoldings = staticHoldings.map(holding => {
                const marketData = priceMap[holding.symbol];
                const ltp = marketData ? marketData.price : holding.purchasePrice;
                const change = marketData ? marketData.change : 0;
                return { ...holding, ltp, currentValue: holding.quantity * ltp, pnl: (ltp - holding.purchasePrice) * holding.quantity, todaysPnl: holding.quantity * change };
            });
            let totalPortfolioValue = 0, totalTodaysGainLoss = 0, totalInvestment = 0;
            finalCalculatedHoldings.forEach(holding => {
                totalPortfolioValue += holding.currentValue; totalTodaysGainLoss += holding.todaysPnl; totalInvestment += holding.totalCost;
            });
            const totalOverallGainLoss = totalPortfolioValue - totalInvestment;
            const finalPortfolioState = { holdings: finalCalculatedHoldings, totals: { portfolioValue: totalPortfolioValue, todaysGainLoss: totalTodaysGainLoss, overallGainLoss: totalOverallGainLoss }, transactions };
            setPortfolio(finalPortfolioState);
            return finalPortfolioState;
        };
        
        const generateMockPriceMap = (currentHoldings) => {
            const mockPriceMap = {};
            currentHoldings.forEach(holding => {
                const basePrice = holding.ltp || holding.purchasePrice;
                const mockPrice = basePrice * (1 + (Math.random() - 0.5) * 0.01);
                const mockChange = (mockPrice - basePrice);
                mockPriceMap[holding.symbol] = { price: mockPrice, change: mockChange, name: holding.symbol };
            });
            return mockPriceMap;
        };

        if (USE_MOCK_DATA) {
            calculateFinalPortfolio(generateMockPriceMap(staticHoldings));
            const intervalId = setInterval(() => {
                setPortfolio(currentPortfolio => {
                    const newPriceMap = generateMockPriceMap(currentPortfolio.holdings);
                    const updatedPortfolio = calculateFinalPortfolio(newPriceMap);
                    return updatedPortfolio;
                });
            }, 3000);
            return () => clearInterval(intervalId);
        } else {
            // Real API logic would go here
            console.log("Real API calls are disabled. Set USE_MOCK_DATA to false to enable them.");
            calculateFinalPortfolio({}); // Calculate with no live prices
        }
    
    }, [staticHoldings, user, transactions]);

    return { portfolio, loading, error };
};

export default usePortfolioData;