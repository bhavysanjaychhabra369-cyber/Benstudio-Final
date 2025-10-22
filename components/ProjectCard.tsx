import React from 'react';
import { Project } from '../types';
import { FolderIcon } from './icons';

interface ProjectCardProps {
    project: Project;
    onClick: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
    const statusClasses: Record<Project['status'], string> = {
        'In Progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        'Completed': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'On Hold': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    };

    const colorToTailwind = (color?: string) => {
        if (!color) return 'text-indigo-500'; // Default color
        // e.g., 'bg-blue-500' -> 'text-blue-500'
        return color.replace('bg-', 'text-');
    }

    return (
        <button
            onClick={onClick}
            aria-label={`View project: ${project.name}`}
            className="w-full h-full text-left group p-6 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-black flex flex-col"
        >
            <div className="flex-grow">
                <FolderIcon className={`w-12 h-12 mb-4 transition-colors ${colorToTailwind(project.color)}`} />
                <h3 className="text-base font-bold text-gray-900 dark:text-white truncate transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{project.name}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 truncate">{project.client}</p>
            </div>
            <div className="mt-4 flex-shrink-0">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusClasses[project.status]}`}>
                    {project.status}
                </span>
            </div>
        </button>
    );
};

export default ProjectCard;
