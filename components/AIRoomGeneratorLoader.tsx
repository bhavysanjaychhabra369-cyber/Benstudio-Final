import React, { useState, useEffect } from 'react';
import { SparklesIcon } from './icons';

const loadingTexts = [
    "Initializing AI core...",
    "Loading asset library...",
    "Calibrating photorealism engine...",
    "Building your studio...",
];

const AIRoomGeneratorLoader: React.FC = () => {
    const [text, setText] = useState(loadingTexts[0]);
    const [animationKey, setAnimationKey] = useState(0);

    useEffect(() => {
        let currentTextIndex = 0;
        const timer = setInterval(() => {
            currentTextIndex = (currentTextIndex + 1);
            if (currentTextIndex >= loadingTexts.length) {
                clearInterval(timer);
                return;
            }
            setText(loadingTexts[currentTextIndex]);
            setAnimationKey(k => k + 1);
        }, 900);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center blueprint-bg">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
            <div className="relative z-10 text-center text-white/90 p-8 max-w-lg">
                <SparklesIcon className="w-16 h-16 mx-auto mb-6 text-indigo-400 animate-glow-pulse" />
                <h2 className="text-3xl font-bold tracking-tight">AI Room Generator</h2>
                <div className="h-8 mt-4 text-lg text-white/70">
                    <span
                        key={animationKey}
                        className="content-enter-animation"
                        style={{ display: 'inline-block', animationDuration: '0.5s' }}
                    >
                        {text}
                    </span>
                </div>
                <div className="w-full mx-auto mt-6 bg-white/10 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-indigo-500 h-2.5 rounded-full animate-progress-fill"></div>
                </div>
            </div>
        </div>
    );
};

export default AIRoomGeneratorLoader;
