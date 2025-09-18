import React, { useState, useEffect, useCallback } from 'react';
import { db, collection, getDocs, doc, setDoc, deleteDoc } from '../../config/firebase';
import { EditIcon, TrashIcon } from '../../icons/Icons';

const DealsManager = ({ onDataChange }) => {
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingDeal, setEditingDeal] = useState(null);
    const [name, setName] = useState('');
    const [type, setType] = useState('Pre-IPO');
    const [valuation, setValuation] = useState('');
    const [minInvestment, setMinInvestment] = useState('');

    const fetchDeals = useCallback(async () => {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, "exclusiveDeals"));
        setDeals(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
    }, []);

    useEffect(() => { fetchDeals(); }, [fetchDeals]);

    const resetForm = () => {
        setName(''); setType('Pre-IPO'); setValuation('');
        setMinInvestment(''); setEditingDeal(null); setIsFormVisible(false);
    };

    const handleStartEdit = (deal) => {
        setEditingDeal(deal);
        setName(deal.name);
        setType(deal.type);
        setValuation(deal.valuation);
        setMinInvestment(deal.minInvestment);
        setIsFormVisible(true);
    };

    const handleDelete = async (dealId) => {
        if (window.confirm("Are you sure you want to delete this deal?")) {
            await deleteDoc(doc(db, "exclusiveDeals", dealId));
            fetchDeals();
            onDataChange();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const dealId = editingDeal ? editingDeal.id : doc(collection(db, "exclusiveDeals")).id;
        const data = { name, type, valuation, minInvestment };
        await setDoc(doc(db, "exclusiveDeals", dealId), data);
        resetForm();
        fetchDeals();
        onDataChange();
    };
    
    return (
        <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">Manage Exclusive Deals</h2>
                <button onClick={() => { isFormVisible ? resetForm() : setIsFormVisible(true) }} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm">
                    {isFormVisible ? 'Cancel' : '+ Add New Deal'}
                </button>
            </div>

            {isFormVisible && (
                <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg mb-6 space-y-4 animate-fade-in">
                    <h3 className="text-lg text-white">{editingDeal ? 'Edit Deal' : 'Create New Deal'}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Deal Name (e.g., AeroLaunch Dynamics)" value={name} onChange={e => setName(e.target.value)} className="form-input" required />
                        <select value={type} onChange={e => setType(e.target.value)} className="form-input">
                            <option>Pre-IPO</option>
                            <option>Fractional Real Estate</option>
                            <option>Alternative Investment</option>
                        </select>
                        <input type="text" placeholder="Valuation / Yield (e.g., ₹500 Cr or 9.5%)" value={valuation} onChange={e => setValuation(e.target.value)} className="form-input" required />
                        <input type="text" placeholder="Min. Investment (e.g., ₹2,00,000)" value={minInvestment} onChange={e => setMinInvestment(e.target.value)} className="form-input" required />
                    </div>
                    <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded">
                        {editingDeal ? 'Update Deal' : 'Save New Deal'}
                    </button>
                </form>
            )}

            {loading ? <p>Loading deals...</p> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-700">
                           <tr>
                               <th className="p-3 font-semibold">Name</th>
                               <th className="p-3 font-semibold">Type</th>
                               <th className="p-3 font-semibold">Valuation/Yield</th>
                               <th className="p-3 font-semibold">Min. Investment</th>
                               <th className="p-3 font-semibold text-center">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                            {deals.map(deal => (
                                <tr key={deal.id} className="border-b border-gray-700 last:border-b-0">
                                   <td className="p-3">{deal.name}</td>
                                   <td className="p-3"><span className="text-xs font-bold uppercase text-blue-400">{deal.type}</span></td>
                                   <td className="p-3">{deal.valuation}</td>
                                   <td className="p-3">{deal.minInvestment}</td>
                                   <td className="p-3 text-center">
                                        <div className="flex justify-center items-center space-x-4">
                                            <button onClick={() => handleStartEdit(deal)} className="text-gray-400 hover:text-blue-400"><EditIcon className="w-5 h-5" /></button>
                                            <button onClick={() => handleDelete(deal.id)} className="text-gray-400 hover:text-red-400"><TrashIcon className="w-5 h-5" /></button>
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

export default DealsManager;