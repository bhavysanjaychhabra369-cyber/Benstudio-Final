import React from 'react';
import { PlusIcon } from './icons';

// Placeholder data
const userDesigns = [
    { id: 1, title: "Oakwood Armchair Concept", imageUrl: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?q=80&w=1000&auto=format&fit=crop" },
    { id: 2, title: "Marble & Brass Coffee Table", imageUrl: "https://images.unsplash.com/photo-1611202352531-83b3d491c828?q=80&w=1000&auto=format&fit=crop" },
    { id: 3, title: "Walnut Bookshelf", imageUrl: "https://images.unsplash.com/photo-1600122114325-1594a37b12d5?q=80&w=1000&auto=format&fit=crop" },
];

const DesignCard: React.FC<{ design: typeof userDesigns[0] }> = ({ design }) => (
    <div className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
        <img src={design.imageUrl} alt={design.title} className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-4">
            <h3 className="text-lg font-semibold text-white">{design.title}</h3>
        </div>
    </div>
);


const BentPage: React.FC = () => {
    return (
        <div>
            <header className="mb-12 text-center">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Your Workshop</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Manage your uploaded designs and create new ones.</p>
            </header>

            <div className="mb-12">
                <button className="w-full bg-white dark:bg-gray-900/50 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center group hover:border-indigo-500 dark:hover:border-indigo-500 transition-all duration-300">
                    <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 transition-colors">
                        <PlusIcon className="w-8 h-8 text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <h2 className="mt-4 text-xl font-semibold text-gray-800 dark:text-gray-200">Add a New Design</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">Upload an image of your creation.</p>
                </button>
            </div>

            <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Designs</h2>
                {userDesigns.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {userDesigns.map(design => <DesignCard key={design.id} design={design} />)}
                    </div>
                ) : (
                    <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                        <p>No designs uploaded yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BentPage;
