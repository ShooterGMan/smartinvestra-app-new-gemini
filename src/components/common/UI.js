import React from 'react';

export const GradientText = ({ children }) => (
    <span className="bg-gradient-to-r from-blue-500 to-blue-400 bg-clip-text text-transparent">
        {children}
    </span>
);

export const SectionTitle = ({ children }) => (
    <h2 className="text-3xl md:text-4xl font-bold text-white text-center">
        {children}
    </h2>
);

export const SectionSubtitle = ({ children }) => (
    <p className="mt-4 text-lg text-gray-400 text-center max-w-3xl mx-auto">
        {children}
    </p>
);