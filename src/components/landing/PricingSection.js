import React from 'react';
import { SectionTitle } from '../common/UI';
import { CheckCircleIcon } from '../../icons/Icons';

const PricingSection = ({ onUnlockPremium }) => (
    <section id="pricing" className="py-20 md:py-28 bg-black">
        <div className="w-full px-6">
            <SectionTitle>Find the Perfect Plan</SectionTitle>
            <div className="mt-16 grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
                <div className="card p-8">
                    <h3 className="text-2xl font-bold text-white">Free</h3>
                    <p className="mt-6 text-4xl font-extrabold text-white">₹0 <span className="text-xl font-medium text-gray-400">/ month</span></p>
                    <ul className="mt-8 space-y-4 text-gray-300">
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3" /> Weekly market insights</li>
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3" /> Starter portfolios</li>
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3" /> SIP & goal calculators</li>
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3" /> Beginner video courses</li>
                    </ul>
                </div>
                <div className="card p-8 border-2 border-blue-500 relative">
                    <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-4 py-1 rounded-bl-lg">MOST POPULAR</div>
                    <h3 className="text-2xl font-bold text-blue-400">Premium</h3>
                    <p className="mt-6 text-4xl font-extrabold text-white">₹499 <span className="text-xl font-medium text-gray-400">/ first month</span></p>
                    <ul className="mt-8 space-y-4 text-gray-300">
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3" /> <span className="font-semibold text-gray-100">Exclusive stock picks</span></li>
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3" /> <span className="font-semibold text-gray-100">Priority access to pre-IPO deals</span></li>
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3" /> <span className="font-semibold text-gray-100">AI-powered portfolio tracking</span></li>
                        <li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3" /> <span className="font-semibold text-gray-100">Weekly live market calls</span></li>
                    </ul>
                    <button onClick={onUnlockPremium} className="mt-10 w-full bg-blue-600 text-white font-bold text-lg py-3 rounded-lg hover:bg-blue-700 transition-all duration-300">Unlock Premium</button>
                </div>
            </div>
        </div>
    </section>
);

export default PricingSection;