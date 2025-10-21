import React from 'react';
import { Project } from '../types';
import { MoreHorizontalIcon } from './icons';

interface ProjectCardProps {
    project: Project;
    onClick: () => void;
}

const statusClasses: { [key in Project['status']]: string } = {
    'In Progress': 'bg-blue-500/10 text-blue-500 ring-blue-500/20',
    'Completed': 'bg-green-500/10 text-green-500 ring-green-500/20',
    'On Hold': 'bg-yellow-500/10 text-yellow-500 ring-yellow-500/20',
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
    // Stop propagation for the "more options" button to prevent card click
    const handleMoreClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        // Future logic for dropdown menu can go here
    };

    return (
        <div
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault(); // Prevent scrolling on spacebar
                    onClick();
                }
            }}
            role="button"
            tabIndex={0}
            aria-label={`View project: ${project.name}`}
            className="group relative bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-black"
        >
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div className="flex-grow min-w-0">
                        <p className="text-base font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{project.name}</p>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 truncate">{project.client}</p>
                    </div>
                     <button
                        onClick={handleMoreClick}
                        aria-label={`More options for ${project.name}`}
                        className="relative z-10 p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full ml-2"
                     >
                        <MoreHorizontalIcon className="w-5 h-5"/>
                    </button>
                </div>
                <div className="mt-4 flex justify-between items-center">
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[project.status]} ring-1 ring-inset ring-current`}>
                        {project.status}
                    </div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(project.budget)}</p>
                </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true"></div>
        </div>
    );
};

export default ProjectCard;