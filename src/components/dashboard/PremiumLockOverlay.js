import React from 'react';
import { DiamondIcon } from '../../icons/Icons';

const PremiumLockOverlay = ({ onUnlockPremium }) => (
    <div className="relative">
        <div className="blur-md">
            <h1 className="text-3xl font-bold text-white">Exclusive Premium Content</h1>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-50">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="card p-6">
                        <div className="h-8 w-3/4 bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-4 w-1/2 bg-gray-700 rounded mt-4 animate-pulse"></div>
                        <div className="h-4 w-1/4 bg-blue-900/30 rounded-full mt-4 animate-pulse"></div>
                    </div>
                ))}
            </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/70 backdrop-blur-sm rounded-lg">
            <DiamondIcon className="w-16 h-16 text-blue-500" />
            <h2 className="mt-4 text-2xl font-bold text-white">Unlock Premium Access</h2>
            <p className="mt-2 text-gray-400">Upgrade your plan to view exclusive content.</p>
            <button onClick={onUnlockPremium} className="mt-6 bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-all">Upgrade to Premium</button>
        </div>
    </div>
);

export default PremiumLockOverlay;