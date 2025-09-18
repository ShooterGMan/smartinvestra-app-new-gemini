import React, { useState, useEffect } from 'react';
import { stockList } from '../../constants/stockList';

const MARKETSTACK_API_KEY = "a84bf2ae5fa4bd98bc01a17718aadca8";
const USE_MOCK_DATA = true; // Use mock data to save API quota

const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
        return () => { clearTimeout(handler); };
    }, [value, delay]);
    return debouncedValue;
};

const AssetSearchInput = ({ onAssetSelect, initialSearchTerm = '' }) => {
    const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    useEffect(() => {
        setSearchTerm(initialSearchTerm);
    }, [initialSearchTerm]);

    useEffect(() => {
        const searchAssets = async () => {
            if (debouncedSearchTerm.length < 2) {
                setSearchResults([]);
                return;
            }
            setIsSearching(true);
            
            if (USE_MOCK_DATA) {
                const mockResults = stockList.filter(stock =>
                    stock.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                    stock.symbol.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
                );
                setTimeout(() => {
                    setSearchResults(mockResults);
                    setIsSearching(false);
                }, 300);
            } else {
                try {
                    const url = `http://api.marketstack.com/v1/tickers?access_key=${MARKETSTACK_API_KEY}&search=${debouncedSearchTerm}`;
                    const response = await fetch(url);
                    const data = await response.json();
                    if (data && data.data) {
                        // Filter for stocks from IN/US and also Cryptocurrencies
                        const filtered = data.data.filter(s => 
                            (s.has_eod || s.has_intraday) && 
                            (s.stock_exchange?.country_code === 'IN' || s.stock_exchange?.country_code === 'US' || s.stock_exchange?.acronym === 'CRYPTO')
                        );
                        setSearchResults(filtered);
                    }
                } catch (error) {
                    console.error("Failed to search assets:", error);
                }
            }
            setIsSearching(false);
        };

        searchAssets();
    }, [debouncedSearchTerm]);

    const handleSelect = (asset) => {
        // Marketstack uses .XNSE, we convert it to our .NS format
        const symbol = asset.symbol.includes('.XNSE') ? asset.symbol.replace('.XNSE', '.NS') : asset.symbol;
        onAssetSelect({ name: asset.name, symbol: symbol });
        setSearchTerm(asset.name);
        setIsActive(false);
    };

    return (
        <div className="relative">
            <label className="block text-sm font-medium text-gray-400">Search Stock or Crypto</label>
            <input 
                type="text" 
                className="form-input mt-1" 
                placeholder="e.g., Reliance, Bitcoin, or AAPL"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsActive(true)}
                onBlur={() => setTimeout(() => setIsActive(false), 200)}
            />
            { isActive && (
                <div className="absolute top-full left-0 w-full bg-gray-700 border border-gray-600 rounded-md mt-1 z-10 max-h-60 overflow-y-auto">
                    {isSearching ? (
                        <div className="p-2 text-gray-400">Searching...</div>
                    ) : searchResults.length > 0 ? (
                        searchResults.map(asset => (
                            <div key={asset.symbol} onMouseDown={() => handleSelect(asset)} className="p-2 hover:bg-blue-600 cursor-pointer">
                                <p className="font-semibold">{asset.name}</p>
                                <p className="text-xs text-gray-400">{asset.symbol}</p>
                            </div>
                        ))
                    ) : (
                        debouncedSearchTerm.length > 1 && <div className="p-2 text-gray-400">No results found.</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AssetSearchInput;