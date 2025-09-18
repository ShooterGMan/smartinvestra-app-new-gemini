import React from 'react';

const HeroAnimation = () => {
    return (
        <div className="relative w-full max-w-lg h-64 md:h-80 mx-auto">
            <style>{`.anim-bar { animation: grow 1.5s infinite alternate; } @keyframes grow { 0% { transform: scaleY(0.1); } 100% { transform: scaleY(1); } }`}</style>
            <div className="absolute inset-0 flex items-end justify-around space-x-2">
                {[...Array(12)].map((_, i) => (
                    <div key={i} className="anim-bar w-4 bg-blue-500/30 rounded-t-full" style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.1}s` }}></div>
                ))}
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 md:w-40 md:h-40 bg-gray-900/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-blue-500">
                        <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" />
                        <path d="M2 17L12 22L22 17L12 12L2 17Z" fill="currentColor" opacity="0.7" />
                        <path d="M2 12L12 17L22 12L12 7L2 12Z" fill="currentColor" opacity="0.4" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default HeroAnimation;