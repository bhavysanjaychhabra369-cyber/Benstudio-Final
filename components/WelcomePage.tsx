import React from 'react';

interface WelcomePageProps {
    onEnter: () => void;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onEnter }) => {
    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-black text-white overflow-hidden vignette">
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 animated-gradient-bg"></div>

            {/* Animated Blobs for depth */}
            <div className="blob w-96 h-96 -top-20 -left-20" style={{ animationDelay: '1s' }}></div>
            <div className="blob w-80 h-80 -bottom-20 -right-20 animation-delay-400"></div>

            {/* Content */}
            <div className="relative z-10 text-center flex flex-col items-center">
                <svg
                    width="64"
                    height="64"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-white mx-auto mb-6 animate-cinematic-icon"
                    style={{ animationDelay: '200ms' }}
                >
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                </svg>

                <h1
                    className="text-6xl md:text-7xl font-extrabold tracking-tighter text-white animate-cinematic-text"
                    style={{ animationDelay: '400ms' }}
                >
                    Bent Studio
                </h1>

                <p
                    className="mt-4 text-xl md:text-2xl text-white/80 max-w-md tracking-wide animate-cinematic-text"
                    style={{ animationDelay: '600ms' }}
                >
                    Furniture made easy
                </p>

                <div
                    className="mt-16 animate-cinematic-text"
                    style={{ animationDelay: '900ms' }}
                >
                    <button
                        onClick={onEnter}
                        className="px-10 py-4 rounded-full font-semibold text-base bg-white/5 text-white border border-white/20 backdrop-blur-lg transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:scale-105 hover:shadow-xl hover:shadow-white/10 active:scale-100 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                        Enter Studio
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WelcomePage;