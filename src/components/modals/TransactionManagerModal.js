import React, { useState, useEffect, useCallback } from 'react';
import { db, doc, setDoc, collection, query, orderBy, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp } from '../../config/firebase';
import { formatCurrency } from '../../utils/formatters';
import { XIcon, TrashIcon, StarIcon, EditIcon } from '../../icons/Icons';
import { stockList } from '../../constants/stockList';

const MARKETSTACK_API_KEY = "YOUR_MARKETSTACK_API_KEY_HERE";

// Set to true to use mock search, false to use live API
const USE_MOCK_DATA = true;

const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
        return () => { clearTimeout(handler); };
    }, [value, delay]);
    return debouncedValue;
};

const TransactionManagerModal = ({ user, onClose, onTransactionAdd }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [bookmarks, setBookmarks] = useState([]);
    const [bookmarkSymbols, setBookmarkSymbols] = useState(new Set());
    const [assetType, setAssetType] = useState('stock');
    const [assetName, setAssetName] = useState('');
    const [quantity, setQuantity] = useState('');
    const [price, setPrice] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isSearchActive, setIsSearchActive] = useState(false);
    const [editingTx, setEditingTx] = useState(null);
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const fetchBookmarks = useCallback(async () => {
        try {
            const bookmarksRef = collection(db, "bookmarkedStocks");
            const querySnapshot = await getDocs(bookmarksRef);
            const fetchedBookmarks = querySnapshot.docs.map(doc => ({ symbol: doc.id, ...doc.data() }));
            setBookmarks(fetchedBookmarks);
            setBookmarkSymbols(new Set(fetchedBookmarks.map(b => b.symbol)));
        } catch (error) { console.error("Error fetching bookmarks:", error); }
    }, []);

    const fetchTransactions = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        const transactionsRef = collection(db, "users", user.id, "transactions");
        const q = query(transactionsRef, orderBy("date", "desc"));
        const querySnapshot = await getDocs(q);
        setTransactions(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
    }, [user]);

    useEffect(() => {
        fetchTransactions();
        fetchBookmarks();
    }, [fetchTransactions, fetchBookmarks]);

    useEffect(() => {
        if (editingTx) {
            setAssetType(editingTx.assetType || 'stock');
            setAssetName(editingTx.symbol);
            setSearchTerm(editingTx.name || editingTx.symbol);
            setQuantity(editingTx.quantity);
            setPrice(editingTx.price);
        }
    }, [editingTx]);

    useEffect(() => {
        const searchStocks = () => {
            if (assetType !== 'stock') { setSearchResults([]); return; }
            if (debouncedSearchTerm.length < 1) {
                setSearchResults(stockList);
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
                }, 200);
            } else {
                // Real API search logic would go here
                console.warn("Real API search is disabled. Set USE_MOCK_DATA to false to enable.");
                setIsSearching(false);
                setSearchResults([]);
            }
        };
        searchStocks();
    }, [debouncedSearchTerm, assetType]);

    const handleSelectStock = (stock) => {
        const symbol = stock.symbol.includes('.XNSE') ? stock.symbol.replace('.XNSE', '.NS') : stock.symbol;
        setAssetName(symbol);
        setSearchTerm(stock.name);
        setIsSearchActive(false);
    };

    const resetForm = () => {
        setAssetType('stock'); setAssetName(''); setSearchTerm('');
        setQuantity(''); setPrice(''); setEditingTx(null);
    };

    const handleLogTransaction = async (type) => {
        if (!assetName || !quantity || !price || parseFloat(quantity) <= 0 || parseFloat(price) <= 0) {
            showMessage("Please fill in all fields with valid numbers."); return;
        }
        const newTransaction = {
            assetType, symbol: assetName, name: assetType === 'stock' ? searchTerm : assetName,
            quantity: parseFloat(quantity), price: parseFloat(price), type, date: serverTimestamp()
        };
        try {
            await addDoc(collection(db, "users", user.id, "transactions"), newTransaction);
            fetchTransactions();
            showMessage(`Successfully logged ${type.toUpperCase()} of ${assetName}.`);
            onTransactionAdd();
            resetForm();
        } catch (error) { console.error("Error adding transaction:", error); showMessage("Failed to log transaction."); }
    };
    
    const handleUpdateTransaction = async () => {
        if (!editingTx) return;
        if (!assetName || !quantity || !price || parseFloat(quantity) <= 0 || parseFloat(price) <= 0) {
            showMessage("Please fill in all fields with valid numbers."); return;
        }
        const updatedData = {
            assetType, symbol: assetName, name: assetType === 'stock' ? searchTerm : assetName,
            quantity: parseFloat(quantity), price: parseFloat(price), date: editingTx.date
        };
        try {
            const docRef = doc(db, "users", user.id, "transactions", editingTx.id);
            await updateDoc(docRef, updatedData);
            fetchTransactions();
            showMessage(`Transaction for ${assetName} updated.`);
            onTransactionAdd();
            resetForm();
        } catch (error) { console.error("Error updating transaction:", error); showMessage("Failed to update transaction."); }
    };
    
    const handleDeleteTransaction = async (transactionId) => {
        if (window.confirm("Are you sure you want to delete this transaction?")) {
            try {
                const docRef = doc(db, "users", user.id, "transactions", transactionId);
                await deleteDoc(docRef);
                setTransactions(prev => prev.filter(tx => tx.id !== transactionId));
                showMessage("Transaction deleted successfully.");
                onTransactionAdd();
            } catch (error) { console.error("Error deleting transaction:", error); showMessage("Failed to delete transaction."); }
        }
    };
    
    const handleToggleBookmark = async (stock) => {
        const symbol = stock.symbol.includes('.XNSE') ? stock.symbol.replace('.XNSE', '.NS') : stock.symbol;
        const isBookmarked = bookmarkSymbols.has(symbol);
        try {
            const bookmarkRef = doc(db, "bookmarkedStocks", symbol);
            if (isBookmarked) {
                await deleteDoc(bookmarkRef);
                showMessage(`${symbol} removed from bookmarks.`);
            } else {
                await setDoc(bookmarkRef, { name: stock.name });
                showMessage(`${symbol} added to bookmarks.`);
            }
            fetchBookmarks();
        } catch (error) { console.error("Error toggling bookmark:", error); showMessage("Failed to update bookmarks."); }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-4xl relative border border-gray-700 max-h-[90vh] flex flex-col">
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon /></button>
            <h2 className="text-2xl font-bold text-white mb-6 flex-shrink-0">Manage Transactions</h2>
            
            <div className="card p-6 mb-6 flex-shrink-0">
                <h3 className="text-xl font-semibold text-white">{editingTx ? `Editing: ${editingTx.name}` : 'Log New Transaction'}</h3>
                
                {bookmarks.length > 0 && assetType === 'stock' && (
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-400 mb-2">Bookmarked Stocks</label>
                        <div className="flex flex-wrap gap-2">
                            {bookmarks.map(bm => ( <button key={bm.symbol} onClick={() => handleSelectStock(bm)} className="bg-gray-700 text-sm px-3 py-1 rounded-full hover:bg-blue-600 transition-colors"> {bm.name} </button> ))}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Asset Type</label>
                        <select value={assetType} onChange={(e) => setAssetType(e.target.value)} className="form-input mt-1">
                            <option value="stock">Stock</option>
                            <option value="crypto">Crypto</option>
                            <option value="real_estate">Real Estate</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-400">{assetType === 'stock' ? 'Search Stock' : 'Asset Name'}</label>
                        {assetType === 'stock' ? (
                            <>
                                <input type="text" className="form-input mt-1" placeholder="e.g., Reliance" value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setAssetName(''); }}
                                    onFocus={() => setIsSearchActive(true)}
                                    onBlur={() => setTimeout(() => setIsSearchActive(false), 200)}
                                />
                                { isSearchActive && (
                                    <div className="absolute top-full left-0 w-full bg-gray-700 border border-gray-600 rounded-md mt-1 z-10 max-h-60 overflow-y-auto">
                                        {isSearching ? (<div className="p-2 text-gray-400">Searching...</div>
                                        ) : searchResults.length > 0 ? (
                                            searchResults.map(stock => (
                                                <div key={stock.symbol} className="flex justify-between items-center p-2 hover:bg-blue-600 group" onMouseDown={() => handleSelectStock(stock)}>
                                                    <div><p className="font-semibold">{stock.name}</p><p className="text-xs text-gray-400 group-hover:text-white">{stock.symbol}</p></div>
                                                    <button onClick={(e) => { e.stopPropagation(); handleToggleBookmark(stock); }} className="text-gray-500 hover:text-yellow-400">
                                                        <StarIcon isFilled={bookmarkSymbols.has(stock.symbol.includes('.XNSE') ? stock.symbol.replace('.XNSE', '.NS') : stock.symbol)} className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            ))
                                        ) : ( debouncedSearchTerm.length > 1 && <div className="p-2 text-gray-400">No results found.</div> )}
                                    </div>
                                )}
                            </>
                        ) : (
                            <input type="text" className="form-input mt-1" placeholder="e.g., Bitcoin, Noida Property" value={assetName} onChange={(e) => setAssetName(e.target.value)} />
                        )}
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Quantity</label>
                        <input type="number" className="form-input mt-1" placeholder="10" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Price per Unit (₹)</label>
                        <input type="number" className="form-input mt-1" placeholder="2500.50" value={price} onChange={(e) => setPrice(e.target.value)} />
                    </div>
                </div>

                <div className="flex items-center space-x-2 mt-6">
                    {editingTx ? (
                        <>
                            <button onClick={handleUpdateTransaction} className="bg-blue-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 h-10">Update Transaction</button>
                            <button onClick={resetForm} className="bg-gray-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-gray-700 h-10">Cancel</button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => handleLogTransaction('buy')} className="bg-green-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-green-700 h-10">Log Buy</button>
                            <button onClick={() => handleLogTransaction('sell')} className="bg-red-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-red-700 h-10">Log Sell</button>
                        </>
                    )}
                </div>
                {message && <p className="mt-4 text-center text-sm text-green-400">{message}</p>}
            </div>

            <div className="flex flex-col flex-grow min-h-0">
                <h3 className="text-xl font-semibold text-white mb-4">Transaction History</h3>
                <div className="overflow-y-auto">
                    {loading ? <p>Loading history...</p> : transactions.length === 0 ? <p className="text-gray-400">No transactions found.</p> : (
                        <table className="w-full text-left">
                            <thead className="bg-gray-700 sticky top-0">
                                <tr>
                                    <th className="p-3 font-semibold text-sm">Date</th>
                                    <th className="p-3 font-semibold text-sm">Type</th>
                                    <th className="p-3 font-semibold text-sm">Symbol/Name</th>
                                    <th className="p-3 font-semibold text-sm text-right">Qty</th>
                                    <th className="p-3 font-semibold text-sm text-right">Price</th>
                                    <th className="p-3 font-semibold text-sm text-right">Total Amount</th>
                                    <th className="p-3 font-semibold text-sm text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx.id} className="border-b border-gray-700 last:border-b-0">
                                        <td className="p-3 text-sm">{tx.date?.seconds ? new Date(tx.date.seconds * 1000).toLocaleDateString() : '...'}</td>
                                        <td className={`p-3 text-sm capitalize font-semibold ${tx.type === 'buy' ? 'text-green-400' : 'text-red-400'}`}>{tx.type}</td>
                                        <td className="p-3 text-sm">{tx.name}</td>
                                        <td className="p-3 text-sm text-right">{tx.quantity.toFixed(4)}</td>
                                        <td className="p-3 text-sm text-right">{formatCurrency(tx.price)}</td>
                                        <td className="p-3 text-sm text-right font-semibold">{formatCurrency(tx.quantity * tx.price)}</td>
                                        <td className="p-3 text-center">
                                            <div className="flex justify-center items-center space-x-3">
                                                <button onClick={() => setEditingTx(tx)} className="text-gray-400 hover:text-blue-400 transition-colors"><EditIcon className="w-4 h-4" /></button>
                                                <button onClick={() => handleDeleteTransaction(tx.id)} className="text-gray-400 hover:text-red-400 transition-colors"><TrashIcon className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
      </div>
    );
};

export default TransactionManagerModal;