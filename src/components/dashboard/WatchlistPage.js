import React, { useState, useEffect, useCallback } from 'react';
import { db, doc, setDoc, deleteDoc, collection, getDocs } from '../../config/firebase';
import { stockList } from '../../constants/stockList';
import { formatCurrency } from '../../utils/formatters';

const MARKETSTACK_API_KEY = "YOUR_MARKETSTACK_API_KEY_HERE";
const USE_MOCK_DATA = true; // Set to false to use the real Marketstack API

const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
        return () => { clearTimeout(handler); };
    }, [value, delay]);
    return debouncedValue;
};

const WatchlistPage = ({ user }) => {
    const [watchlist, setWatchlist] = useState([]);
    const [watchlistPrices, setWatchlistPrices] = useState({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const fetchWatchlist = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        const watchlistRef = collection(db, "users", user.uid, "watchlist");
        const querySnapshot = await getDocs(watchlistRef);
        const items = querySnapshot.docs.map(doc => ({ symbol: doc.id, ...doc.data() }));
        setWatchlist(items);
        setLoading(false);
    }, [user]);

    useEffect(() => {
        fetchWatchlist();
    }, [fetchWatchlist]);

    useEffect(() => {
        const searchStocks = () => {
            if (debouncedSearchTerm.length < 2) { setSearchResults([]); return; }
            setIsSearching(true);
            const mockResults = stockList.filter(stock =>
                stock.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                stock.symbol.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
            );
            setTimeout(() => {
                setSearchResults(mockResults);
                setIsSearching(false);
            }, 300);
        };
        searchStocks();
    }, [debouncedSearchTerm]);

    useEffect(() => {
        const fetchPrices = async () => {
            if (watchlist.length === 0) return;
            const stockItems = watchlist.filter(item => item.assetType === 'stock');
            if (stockItems.length === 0) return;

            if (USE_MOCK_DATA) {
                const newPrices = {};
                stockItems.forEach(item => {
                    newPrices[item.symbol] = {
                        price: Math.random() * 4000 + 500,
                        change: (Math.random() - 0.5) * 100,
                    };
                });
                setWatchlistPrices(newPrices);
            } else {
                try {
                    const symbolsForApi = stockItems.map(h => h.symbol.includes('.NS') ? h.symbol.replace('.NS', '.XNSE') : h.symbol).join(',');
                    const url = `http://api.marketstack.com/v1/eod/latest?access_key=${MARKETSTACK_API_KEY}&symbols=${symbolsForApi}`;
                    const response = await fetch(url);
                    const quoteResponses = await response.json();
                    if (quoteResponses.data) {
                        const newPrices = {};
                        quoteResponses.data.forEach(quote => {
                            const originalSymbol = quote.symbol.includes('.XNSE') ? quote.symbol.replace('.XNSE', '.NS') : quote.symbol;
                            newPrices[originalSymbol] = { price: quote.close, change: 0 };
                        });
                        setWatchlistPrices(newPrices);
                    }
                } catch (error) { console.error("Failed to fetch watchlist prices:", error); }
            }
        };
        fetchPrices();
    }, [watchlist]);

    const handleAddToWatchlist = async (stock) => {
        const item = { name: stock.name, symbol: stock.symbol, assetType: 'stock', addedOn: new Date() };
        const watchlistRef = doc(db, "users", user.uid, "watchlist", item.symbol);
        await setDoc(watchlistRef, item);
        setSearchTerm('');
        setSearchResults([]);
        fetchWatchlist();
    };

    const handleRemoveFromWatchlist = async (symbol) => {
        const watchlistRef = doc(db, "users", user.uid, "watchlist", symbol);
        await deleteDoc(watchlistRef);
        fetchWatchlist();
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">My Watchlist</h1>
            
            <div className="card p-6 mt-8">
                <div className="relative max-w-lg">
                    <label className="block text-sm font-medium text-gray-300">Add Stock to Watchlist</label>
                    <input type="text" className="form-input mt-1" placeholder="Search for a stock..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    { (isSearching || searchResults.length > 0) && searchTerm.length > 1 && (
                        <div className="absolute top-full left-0 w-full bg-gray-700 border border-gray-600 rounded-md mt-1 z-10 max-h-60 overflow-y-auto">
                            {isSearching && <div className="p-3 text-gray-400">Searching...</div>}
                            {searchResults.map(stock => (
                                <div key={stock.symbol} className="flex justify-between items-center p-3 hover:bg-blue-600 group">
                                    <div>
                                        <p className="font-semibold">{stock.name}</p>
                                        <p className="text-xs text-gray-400 group-hover:text-white">{stock.symbol}</p>
                                    </div>
                                    <button onClick={() => handleAddToWatchlist(stock)} className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-md">Add</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-8">
                {loading ? <p>Loading watchlist...</p> : watchlist.length === 0 ? (
                    <div className="card p-8 text-center text-gray-400">Your watchlist is empty. Use the search bar above to add stocks.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {watchlist.map(item => {
                            const priceData = watchlistPrices[item.symbol];
                            const isProfit = priceData && priceData.change >= 0;
                            return (
                                <div key={item.symbol} className="card p-4 flex justify-between items-center relative">
                                    <div>
                                        <p className="font-bold text-lg text-white">{item.name}</p>
                                        <p className="text-sm text-gray-400">{item.symbol}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-xl text-white">{priceData ? formatCurrency(priceData.price) : '...'}</p>
                                        <p className={`text-sm font-semibold ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                                            {priceData ? `${isProfit ? '+' : ''}${formatCurrency(priceData.change)}` : '...'}
                                        </p>
                                    </div>
                                    <button onClick={() => handleRemoveFromWatchlist(item.symbol)} className="absolute top-2 right-2 text-gray-500 hover:text-red-400 font-bold text-lg">&times;</button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WatchlistPage;