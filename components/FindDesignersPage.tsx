import React, { useState, useMemo } from 'react';
import { Designer } from '../types';
import { designers } from '../data/designerData';
import DesignerProfileCard from './DesignerProfileCard';
import { SearchIcon, UsersIcon } from './icons';
import Button from './Button';

interface FindDesignersPageProps {
    onSelectDesigner: (designer: Designer) => void;
}

const FindDesignersPage: React.FC<FindDesignersPageProps> = ({ onSelectDesigner }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredDesigners = useMemo(() => {
        if (!searchTerm) {
            return designers;
        }
        const lowercasedFilter = searchTerm.toLowerCase();
        return designers.filter(designer =>
            designer.name.toLowerCase().includes(lowercasedFilter) ||
            designer.specialty.toLowerCase().includes(lowercasedFilter) ||
            designer.location.toLowerCase().includes(lowercasedFilter) ||
            designer.tags.some(tag => tag.toLowerCase().includes(lowercasedFilter))
        );
    }, [searchTerm]);

    return (
        <div className="space-y-16">
            {/* Hero Section */}
            <div className="text-center py-16 px-4 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white">Find Your Perfect Designer or Architect</h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-500 dark:text-gray-400">
                    Browse our curated network of top-tier professionals to bring your vision to life.
                </p>
                <div className="mt-8 max-w-xl mx-auto">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by name, specialty, or location..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 text-lg bg-gray-100 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            aria-label="Search for a designer"
                        />
                        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Profiles Section */}
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">Featured Professionals</h2>
                {filteredDesigners.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredDesigners.map(designer => (
                            <DesignerProfileCard key={designer.id} designer={designer} onSelect={() => onSelectDesigner(designer)} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
                        <p>No professionals found matching your search criteria.</p>
                    </div>
                )}
            </div>

            {/* How It Works Section */}
            <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">How It Works</h2>
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    <div className="p-6">
                        <div className="text-3xl font-bold text-indigo-500/30 dark:text-indigo-400/30 mb-2">1</div>
                        <h3 className="text-xl font-semibold mb-2">Search</h3>
                        <p className="text-gray-500 dark:text-gray-400">Find professionals by specialty and location.</p>
                    </div>
                    <div className="p-6">
                        <div className="text-3xl font-bold text-indigo-500/30 dark:text-indigo-400/30 mb-2">2</div>
                        <h3 className="text-xl font-semibold mb-2">Compare</h3>
                        <p className="text-gray-500 dark:text-gray-400">View portfolios, services, and reviews.</p>
                    </div>
                    <div className="p-6">
                        <div className="text-3xl font-bold text-indigo-500/30 dark:text-indigo-400/30 mb-2">3</div>
                        <h3 className="text-xl font-semibold mb-2">Connect</h3>
                        <p className="text-gray-500 dark:text-gray-400">Contact your chosen designer directly.</p>
                    </div>
                </div>
            </div>
            
             {/* CTA Section */}
            <div className="bg-indigo-700 dark:bg-indigo-900/50 rounded-2xl p-12 text-center text-white">
                <UsersIcon className="w-12 h-12 mx-auto mb-4 text-indigo-300" />
                <h2 className="text-3xl font-bold">Are you a Designer or Architect?</h2>
                <p className="mt-2 max-w-xl mx-auto text-indigo-200">
                    Join our network to connect with clients and showcase your work to a targeted audience.
                </p>
                <div className="mt-6">
                    <Button variant="primary" className="dark:bg-white dark:text-black hover:dark:bg-gray-200">
                        Join Now
                    </Button>
                </div>
            </div>

        </div>
    );
};

export default FindDesignersPage;
