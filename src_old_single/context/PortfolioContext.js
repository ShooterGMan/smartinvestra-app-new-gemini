// src/context/PortfolioContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import FMP_API_KEY from '../FmpKey';

const PortfolioContext = createContext();

export const usePortfolio = () => {
    return useContext(PortfolioContext);
};

const usePortfolioData = (user) => {
    const [portfolio, setPortfolio] = useState({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user) {
            setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
            setLoading(false);
            return;
        }

        setLoading(true);
        const transactionsRef = collection(db, "users", user.uid, "transactions");
        const q = query(transactionsRef, orderBy("date", "desc"));

        const unsubscribe = onSnapshot(q, async (querySnapshot) => {
            try {
                const transactions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                if (transactions.length === 0) {
                    setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
                    setLoading(false);
                    return;
                }

                const holdingsMap = transactions.reduce((acc, tx) => {
                    const { symbol, quantity, price, type } = tx;
                    if (!acc[symbol]) {
                        acc[symbol] = { symbol, totalQuantity: 0, totalCost: 0 };
                    }
                    if (type === 'buy') {
                        acc[symbol].totalQuantity += quantity;
                        acc[symbol].totalCost += quantity * price;
                    } else if (type === 'sell') {
                        const avgCost = acc[symbol].totalQuantity > 0 ? acc[symbol].totalCost / acc[symbol].totalQuantity : 0;
                        acc[symbol].totalCost -= quantity * avgCost;
                        acc[symbol].totalQuantity -= quantity;
                    }
                    return acc;
                }, {});

                const currentHoldings = Object.values(holdingsMap)
                    .filter(h => h.totalQuantity > 0.00001)
                    .map(h => ({
                        symbol: h.symbol,
                        quantity: h.totalQuantity,
                        purchasePrice: h.totalCost / h.totalQuantity,
                    }));

                if (currentHoldings.length === 0) {
                       setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions });
                       setLoading(false);
                       return;
                }

                const stockSymbols = currentHoldings.filter(h => !h.symbol.endsWith('USD')).map(h => h.symbol).join(',');
                const cryptoSymbols = currentHoldings.filter(h => h.symbol.endsWith('USD')).map(h => h.symbol).join(',');
                
                const priceMap = {};
                
                if (stockSymbols) {
                    const response = await fetch(`https://financialmodelingprep.com/api/v3/quote/${stockSymbols}?apikey=${FMP_API_KEY}`);
                    if (response.ok) {
                        const quotes = await response.json();
                        quotes.forEach(quote => {
                            priceMap[quote.symbol] = { price: quote.price, change: quote.change, name: quote.name };
                        });
                    }
                }

                if (cryptoSymbols) {
                    const response = await fetch(`https://financialmodelingprep.com/api/v3/quote/${cryptoSymbols}?apikey=${FMP_API_KEY}`);
                    if (response.ok) {
                        const quotes = await response.json();
                        quotes.forEach(quote => {
                            priceMap[quote.symbol] = { price: quote.price, change: quote.change, name: quote.name };
                        });
                    }
                }

                let totalPortfolioValue = 0;
                let totalTodaysGainLoss = 0;
                let totalInvestment = 0;

                const calculatedHoldings = currentHoldings.map(holding => {
                    const marketData = priceMap[holding.symbol];
                    if (!marketData) return null;

                    const ltp = marketData.price;
                    const currentValue = holding.quantity * ltp;
                    const pnl = (ltp - holding.purchasePrice) * holding.quantity;
                    const todaysPnl = marketData.change * holding.quantity;

                    totalPortfolioValue += currentValue;
                    totalTodaysGainLoss += todaysPnl;
                    totalInvestment += holding.quantity * holding.purchasePrice;
                    
                    return { ...holding, name: marketData.name || holding.symbol, ltp, currentValue, pnl, todaysPnl };
                }).filter(Boolean);

                const totalOverallGainLoss = totalPortfolioValue - totalInvestment;

                setPortfolio({
                    holdings: calculatedHoldings,
                    totals: { portfolioValue: totalPortfolioValue, todaysGainLoss: totalTodaysGainLoss, overallGainLoss: totalOverallGainLoss },
                    transactions
                });

            } catch (err) {
                console.error("Portfolio calculation error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }, (err) => {
            console.error("Firestore listener error:", err);
            setError("Failed to listen for portfolio updates.");
            setLoading(false);
        });

        return () => unsubscribe();

    }, [user]);

    return { portfolio, loading, error };
};

export const PortfolioProvider = ({ children, user }) => {
    const portfolioData = usePortfolioData(user);
    return (
        <PortfolioContext.Provider value={portfolioData}>
            {children}
        </PortfolioContext.Provider>
    );
};
