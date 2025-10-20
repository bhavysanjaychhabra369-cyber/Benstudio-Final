import React from 'react';
import { Designer } from '../types';
import Button from './Button';

interface DesignerProfileCardProps {
    designer: Designer;
    onSelect: () => void;
}

const DesignerProfileCard: React.FC<DesignerProfileCardProps> = ({ designer, onSelect }) => {
    return (
        <div className="group bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10">
            <div className="p-8">
                <img
                    src={designer.avatar}
                    alt={designer.name}
                    className="w-24 h-24 rounded-full mx-auto ring-4 ring-gray-200 dark:ring-gray-700 group-hover:ring-indigo-500 transition-all duration-300"
                />
                <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">{designer.name}</h3>
                <p className="mt-1 text-indigo-500 dark:text-indigo-400 font-medium">{designer.specialty}</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{designer.location}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {designer.tags.slice(0, 3).map(tag => (
                         <span key={tag} className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4">
                <Button variant="secondary" className="w-full" onClick={onSelect}>
                    View Profile
                </Button>
            </div>
        </div>
    );
};

export default DesignerProfileCard;
