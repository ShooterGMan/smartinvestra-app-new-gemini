import React from 'react';
import { SectionTitle, SectionSubtitle } from '../common/UI';
import { LibraryIcon, DiamondIcon } from '../../icons/Icons';

const ResourcesSection = () => (
    <section id="resources" className="py-20 md:py-28 bg-black">
        <div className="w-full px-6">
            <SectionTitle>The SmartInvestra Learning Hub</SectionTitle>
            <SectionSubtitle>Knowledge is the best investment. Empower yourself with our expert resources.</SectionSubtitle>
            <div className="mt-16 grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                <div className="card p-8">
                    <LibraryIcon className="w-12 h-12 text-blue-500 mb-4" />
                    <h3 className="text-2xl font-bold mb-3 text-white">Free Resources</h3>
                    <p className="mb-6 text-gray-400">Get started with our collection of articles, guides, and market explainers. Perfect for beginners.</p>
                    <a href="#resources" className="font-semibold text-blue-400 hover:underline">Browse Free Articles &rarr;</a>
                </div>
                <div className="card p-8">
                    <DiamondIcon className="w-12 h-12 text-blue-500 mb-4" />
                    <h3 className="text-2xl font-bold mb-3 text-white">Premium Content</h3>
                    <p className="mb-6 text-gray-400">Unlock deep-dive reports, exclusive videos, and recorded masterclasses from industry experts.</p>
                    <a href="#resources" className="font-semibold text-blue-400 hover:underline">Explore Premium Hub &rarr;</a>
                </div>
            </div>
        </div>
    </section>
);

export default ResourcesSection;