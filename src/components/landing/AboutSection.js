import React from 'react';
import TickerTapeWidget from '../widgets/TickerTapeWidget';
import { BarChartIcon, RocketIcon, BrainCircuitIcon } from '../../icons/Icons';

const AboutSection = () => (
    <>
        <div className="py-2 bg-black border-y border-gray-800">
            <TickerTapeWidget />
        </div>
        <section id="about" className="py-20 md:py-28 bg-gray-900">
            <div className="w-full px-6">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="card text-center p-8">
                        <div className="flex items-center justify-center w-16 h-16 bg-blue-900/30 rounded-full mb-6 mx-auto">
                            <BarChartIcon className="w-8 h-8 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Beginner Friendly, Pro Tools</h3>
                        <p className="text-gray-400">Start with simple portfolios and graduate to advanced tools as your confidence grows.</p>
                    </div>
                    <div className="card text-center p-8">
                        <div className="flex items-center justify-center w-16 h-16 bg-blue-900/30 rounded-full mb-6 mx-auto">
                            <RocketIcon className="w-8 h-8 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Beyond the Stock Market</h3>
                        <p className="text-gray-400">Gain access to exclusive opportunities like pre-IPOs and fractional real estate.</p>
                    </div>
                    <div className="card text-center p-8">
                        <div className="flex items-center justify-center w-16 h-16 bg-blue-900/30 rounded-full mb-6 mx-auto">
                            <BrainCircuitIcon className="w-8 h-8 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Education + Execution</h3>
                        <p className="text-gray-400">Learn the 'why' behind every investment and execute your strategy on one seamless platform.</p>
                    </div>
                </div>
            </div>
        </section>
    </>
);

export default AboutSection;