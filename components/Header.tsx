import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="shrink-0 bg-white/80 dark:bg-black/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-end h-16">
                    {/* Quick Order button removed */}
                </div>
            </div>
        </header>
    );
};

export default Header;