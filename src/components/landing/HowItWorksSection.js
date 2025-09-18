import React from 'react';
import { SectionTitle, SectionSubtitle } from '../common/UI';

const HowItWorksSection = () => (
    <section id="how-it-works" className="py-20 md:py-28 bg-black">
        <div className="w-full px-6">
            <SectionTitle>Get Started in Minutes</SectionTitle>
            <SectionSubtitle>A simple, guided path to begin your investment journey.</SectionSubtitle>
            <div className="mt-16 max-w-5xl mx-auto relative">
                <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 border-t-2 border-dashed border-gray-700"></div>
                <div className="grid md:grid-cols-4 gap-12 relative">
                    <div className="text-center">
                        <div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">1</div>
                        <h3 className="mt-6 text-lg font-semibold text-white">Create Account</h3>
                        <p className="mt-2 text-gray-400">Sign up for free and take our quick investor profile quiz.</p>
                    </div>
                    <div className="text-center">
                        <div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">2</div>
                        <h3 className="mt-6 text-lg font-semibold text-white">Get Matched</h3>
                        <p className="mt-2 text-gray-400">We'll match you with starter or premium opportunities.</p>
                    </div>
                    <div className="text-center">
                        <div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">3</div>
                        <h3 className="mt-6 text-lg font-semibold text-white">Open Trading A/C</h3>
                        <p className="mt-2 text-gray-400">Seamlessly open an account with our partners if needed.</p>
                    </div>
                    <div className="text-center">
                        <div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">4</div>
                        <h3 className="mt-6 text-lg font-semibold text-white">Start Investing</h3>
                        <p className="mt-2 text-gray-400">Invest and track your portfolio's growth on your dashboard.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>
);

export default HowItWorksSection;