import React, { useState, useEffect } from 'react';
import { HammerIcon } from './icons';

const loadingTexts = [
    "Gathering tools...",
    "Sanding the edges...",
    "Applying the finish...",
    "Assembling your workspace...",
];

const BentPageLoader: React.FC = () => {
    const [currentTextIndex, setCurrentTextIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTextIndex(prevIndex => (prevIndex + 1) % loadingTexts.length);
        }, 1000); // Change text every second
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center workshop-bg">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
            <div className="relative z-10 text-center text-white/90 p-8">
                <HammerIcon className="w-16 h-16 mx-auto mb-6 text-amber-400 animate-hammer-swing" />
                
                <h2 className="text-3xl font-bold tracking-tight">Entering the Workshop</h2>
                <div className="h-8 mt-4 text-lg text-white/70">
                    <span className="animate-loading-text">{loadingTexts[currentTextIndex]}</span>
                </div>

                <div className="w-full max-w-md mx-auto mt-6 bg-white/10 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-amber-400 h-2.5 rounded-full animate-progress-bar"></div>
                </div>
            </div>
        </div>
    );
};

export default BentPageLoader;