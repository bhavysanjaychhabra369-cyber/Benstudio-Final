import React from 'react';
import { SofaIcon, RugIcon, PaletteIcon, ChevronRightIcon } from './icons';
import { ActiveView } from '../types';

interface BentCustomsPageProps {
    onSetActiveView: (view: ActiveView) => void;
}

const FeatureCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="group relative w-full h-full flex flex-col bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-left backdrop-blur-sm transition-all duration-300 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-black hover:shadow-2xl hover:shadow-indigo-500/10"
        >
            <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg w-fit text-indigo-500 dark:text-indigo-400">
                {icon}
            </div>
            <div className="flex-grow">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{description}</p>
            </div>
            <div className="mt-4 flex items-center justify-end text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                Launch Tool
                <ChevronRightIcon className="w-4 h-4 ml-1 transform transition-transform duration-300 group-hover:translate-x-1" />
            </div>
        </button>
    );
};


const BentCustomsPage: React.FC<BentCustomsPageProps> = ({ onSetActiveView }) => {
    return (
        <div className="studio-bg -m-8 p-8 min-h-[calc(100vh-4rem)]">
            <header className="mb-12 text-center max-w-3xl mx-auto">
                <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white">AI Design Workshop</h1>
                <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                    Welcome to Bent Customs, your personal AI-powered studio. Create, customize, and conceptualize bespoke furniture with our suite of intelligent design tools.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <FeatureCard
                    icon={<SofaIcon className="w-8 h-8" />}
                    title="Generate New Furniture"
                    description="Craft unique furniture from scratch. Describe your idea, and our AI will visualize it for you."
                    onClick={() => onSetActiveView('custom-furniture')}
                />
                <FeatureCard
                    icon={<PaletteIcon className="w-8 h-8" />}
                    title="Customize Existing"
                    description="Upload an image of any furniture and tell the AI how you want to modify it."
                    onClick={() => onSetActiveView('customize-existing')}
                />
                <FeatureCard
                    icon={<RugIcon className="w-8 h-8" />}
                    title="Design a Custom Rug"
                    description="Create beautiful, unique rug designs with intricate patterns and styles for any space."
                    onClick={() => onSetActiveView('custom-rug')}
                />
            </div>
        </div>
    );
};

export default BentCustomsPage;