import React from 'react';
import { SectionTitle, SectionSubtitle } from '../common/UI';
import { LockIcon } from '../../icons/Icons';

const OpportunitiesSection = () => (
    <section id="opportunities" className="py-20 md:py-28 bg-gray-900">
        <div className="w-full px-6">
            <SectionTitle>Explore Investment Opportunities</SectionTitle>
            <SectionSubtitle>A curated selection of investment products to help you build a diversified portfolio.</SectionSubtitle>
            <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-3">Equity & ETF Recommendations</h3>
                    <p className="text-gray-400">Data-driven stock and ETF picks from our expert research team.</p>
                    <div className="mt-4 bg-yellow-900/30 text-yellow-300 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-2">
                        <LockIcon />
                        <span>Premium</span>
                    </div>
                </div>
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-3">Mutual Fund Baskets</h3>
                    <p className="text-gray-400">Themed and goal-based mutual fund portfolios for easy diversification.</p>
                </div>
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-3">Alternative Investments</h3>
                    <p className="text-gray-400">Explore assets beyond traditional markets for higher growth potential.</p>
                </div>
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-3">Real Estate Fractional Opportunities</h3>
                    <p className="text-gray-400">Own a piece of high-value commercial and residential properties.</p>
                </div>
                <div className="card p-6">
                    <h3 className="text-xl font-bold text-white mb-3">Pre-IPO Companies</h3>
                    <p className="text-gray-400">Invest in promising startups before they go public. High risk, high reward.</p>
                </div>
                <div className="card p-6 bg-gray-800/50 flex items-center justify-center text-center">
                    <h3 className="text-xl font-bold text-white">More Coming Soon...</h3>
                </div>
            </div>
        </div>
    </section>
);

export default OpportunitiesSection;