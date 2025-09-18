import React from 'react';

const Logo = () => (
    <div className="flex items-center space-x-2">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" className="fill-blue-500" />
            <path d="M2 17L12 22L22 17L12 12L2 17Z" className="fill-blue-600" />
            <path d="M2 12L12 17L22 12L12 7L2 12Z" className="fill-blue-400" />
        </svg>
        <span className="text-2xl font-bold text-white">Smart<span className="text-blue-500">Investra</span></span>
    </div>
);

export default Logo;