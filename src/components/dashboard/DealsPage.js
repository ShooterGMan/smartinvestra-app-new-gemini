import React, { useState, useEffect } from 'react';
import { db, collection, getDocs } from '../../config/firebase';

const DealsPage = ({ dataVersion }) => {
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDeals = async () => {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, "exclusiveDeals"));
            setDeals(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        };
        fetchDeals();
    }, [dataVersion]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Exclusive Deals</h1>
            {loading ? <p className="mt-8">Loading deals...</p> : (
                <div className="mt-8 space-y-6">
                    {deals.map(deal => (
                        <div key={deal.id} className="card p-6 flex flex-col md:flex-row justify-between items-start md:items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-blue-500">{deal.type}</span>
                                <h3 className="text-xl font-bold text-white mt-1">{deal.name}</h3>
                                <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-gray-400">
                                    <span>Valuation/Yield: <span className="font-semibold text-gray-200">{deal.valuation}</span></span>
                                    <span>Min. Investment: <span className="font-semibold text-gray-200">{deal.minInvestment}</span></span>
                                </div>
                            </div>
                            <button className="mt-4 md:mt-0 bg-green-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-green-600 flex-shrink-0">
                                View Opportunity
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DealsPage;