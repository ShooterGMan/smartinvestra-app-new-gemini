import React, { useState, useEffect, useCallback } from 'react';
import { db, collection, getDocs, doc, setDoc, deleteDoc } from '../../config/firebase';
import { EditIcon, TrashIcon } from '../../icons/Icons';
import AssetSearchInput from './AssetSearchInput';

const ResearchPicksManager = ({ onDataChange }) => {
    const [picks, setPicks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingPick, setEditingPick] = useState(null);
    const [name, setName] = useState('');
    const [symbol, setSymbol] = useState('');
    const [sector, setSector] = useState('');
    const [type, setType] = useState('Momentum Pick');
    const [potential, setPotential] = useState('');
    const [horizon, setHorizon] = useState('');

    const fetchPicks = useCallback(async () => {
        setLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "researchPicks"));
            setPicks(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) { console.error("Error fetching picks:", error); }
        setLoading(false);
    }, []);

    useEffect(() => { fetchPicks(); }, [fetchPicks]);

    const resetForm = () => {
        setName(''); setSymbol(''); setSector(''); setType('Momentum Pick');
        setPotential(''); setHorizon(''); setEditingPick(null); setIsFormVisible(false);
    };

    const handleStartEdit = (pick) => {
        setEditingPick(pick); setName(pick.name); setSymbol(pick.symbol);
        setSector(pick.sector); setType(pick.type); setPotential(pick.potential);
        setHorizon(pick.horizon); setIsFormVisible(true);
    };

    const handleDelete = async (pickId) => {
        if (window.confirm("Are you sure you want to delete this pick?")) {
            try {
                await deleteDoc(doc(db, "researchPicks", pickId));
                fetchPicks();
                onDataChange();
            } catch (error) { console.error("Error deleting pick:", error); }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!symbol || !name) { alert("Please select a valid asset from the search."); return; }
        const pickId = editingPick ? editingPick.id : doc(collection(db, "researchPicks")).id;
        const data = { name, symbol: symbol.toUpperCase(), sector, type, potential, horizon };
        try {
            await setDoc(doc(db, "researchPicks", pickId), data);
            resetForm();
            fetchPicks();
            onDataChange();
        } catch (error) { console.error("Error saving pick:", error); }
    };
    
    const handleAssetSelect = (asset) => {
        setName(asset.name);
        setSymbol(asset.symbol);
    };

    return (
        <div className="card p-6 mt-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-white">Manage Research & Picks</h2>
                <button onClick={() => { isFormVisible ? resetForm() : setIsFormVisible(true) }} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm">
                    {isFormVisible ? 'Cancel' : '+ Add New Pick'}
                </button>
            </div>

            {isFormVisible && (
                <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg mb-6 space-y-4 animate-fade-in">
                    <h3 className="text-xl text-white">{editingPick ? 'Edit Pick' : 'Create New Pick'}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <AssetSearchInput onAssetSelect={handleAssetSelect} initialSearchTerm={name} />
                        </div>
                        <input type="text" placeholder="Selected Name" value={name} className="form-input bg-gray-700 cursor-not-allowed" readOnly />
                        <input type="text" placeholder="Selected Symbol" value={symbol} className="form-input bg-gray-700 cursor-not-allowed" readOnly />
                        <input type="text" placeholder="Sector (e.g., IT)" value={sector} onChange={e => setSector(e.target.value)} className="form-input" required />
                        <select value={type} onChange={e => setType(e.target.value)} className="form-input">
                            <option>Momentum Pick</option>
                            <option>Long-term Pick</option>
                            <option>Breakout Pick</option>
                        </select>
                        <input type="text" placeholder="Potential (e.g., 15-20%)" value={potential} onChange={e => setPotential(e.target.value)} className="form-input" required />
                        <input type="text" placeholder="Horizon (e.g., 3 Months)" value={horizon} onChange={e => setHorizon(e.target.value)} className="form-input" required />
                    </div>
                    <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded">
                        {editingPick ? 'Update Pick' : 'Save New Pick'}
                    </button>
                </form>
            )}

            {loading ? <p>Loading picks...</p> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-700">
                           <tr>
                               <th className="p-3 font-semibold">Name</th>
                               <th className="p-3 font-semibold">Symbol</th>
                               <th className="p-3 font-semibold">Sector</th>
                               <th className="p-3 font-semibold">Type</th>
                               <th className="p-3 font-semibold">Potential</th>
                               <th className="p-3 font-semibold">Horizon</th>
                               <th className="p-3 font-semibold text-center">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                            {picks.map(pick => (
                                <tr key={pick.id} className="border-b border-gray-700 last:border-b-0">
                                   <td className="p-3">{pick.name}</td>
                                   <td className="p-3 font-mono text-gray-400">{pick.symbol}</td>
                                   <td className="p-3">{pick.sector}</td>
                                   <td className="p-3"><span className="bg-blue-900/30 text-blue-300 text-xs font-semibold px-2 py-1 rounded-full">{pick.type}</span></td>
                                   <td className="p-3 text-green-500 font-semibold">{pick.potential}</td>
                                   <td className="p-3">{pick.horizon}</td>
                                    <td className="p-3 text-center">
                                        <div className="flex justify-center items-center space-x-4">
                                            <button onClick={() => handleStartEdit(pick)} className="text-gray-400 hover:text-blue-400"><EditIcon className="w-5 h-5" /></button>
                                            <button onClick={() => handleDelete(pick.id)} className="text-gray-400 hover:text-red-400"><TrashIcon className="w-5 h-5" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ResearchPicksManager;