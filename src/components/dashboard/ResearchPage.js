import React, { useState, useEffect } from 'react';
import { db, collection, getDocs } from '../../config/firebase';
import { Link } from 'react-router-dom';

const ResearchPage = ({ dataVersion }) => {
    const [picks, setPicks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPicks = async () => {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, "researchPicks"));
            setPicks(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        };
        fetchPicks();
    }, [dataVersion]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Research & Picks</h1>
            {loading ? <p className="mt-8 text-gray-400">Loading picks...</p> : (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {picks.map(pick => (
                        <Link to={pick.symbol ? `/asset/${pick.symbol}` : '#'} key={pick.id} className="card block hover:bg-gray-800/50 transition-colors">
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-white">{pick.name}</h3>
                                <p className="text-sm text-gray-400">{pick.sector}</p>
                                <div className="mt-4 bg-blue-900/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full inline-block">{pick.type}</div>
                                <div className="mt-4 pt-4 border-t border-gray-700">
                                    <p className="text-sm">Potential: <span className="font-semibold text-green-500">{pick.potential}</span></p>
                                    <p className="text-sm">Horizon: <span className="font-semibold">{pick.horizon}</span></p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ResearchPage;