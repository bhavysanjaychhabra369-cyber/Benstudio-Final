import React from 'react';
import { Project } from '../../types';
import Button from '../Button';
import { MoreHorizontalIcon, ChevronRightIcon } from '../icons';

interface ProjectHeaderProps {
    project: Project;
    onBack: () => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({ project, onBack }) => {
    const statusClasses = {
        'In Progress': 'bg-blue-500/10 text-blue-500 ring-blue-500/20',
        'Completed': 'bg-green-500/10 text-green-500 ring-green-500/20',
        'On Hold': 'bg-yellow-500/10 text-yellow-500 ring-yellow-500/20',
    };

    return (
        <header className="flex justify-between items-start">
            <div>
                <nav className="flex items-center text-sm mb-2" aria-label="Breadcrumb">
                    <button 
                        onClick={onBack} 
                        className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                        aria-label="Back to dashboard"
                    >
                        Dashboard
                    </button>
                    <ChevronRightIcon className="h-4 w-4 text-gray-400 dark:text-gray-600 mx-1" />
                    <span className="font-medium text-gray-700 dark:text-gray-300 truncate max-w-xs md:max-w-md">{project.name}</span>
                </nav>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
                    <div className="mt-2 flex items-center gap-4 flex-wrap">
                        <p className="text-gray-500 dark:text-gray-400">
                            Client: <span className="font-medium text-gray-700 dark:text-gray-300">{project.client}</span>
                        </p>
                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[project.status]} ring-1 ring-inset ring-current`}>
                            {project.status}
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
                <Button variant="secondary" className="px-4 py-2 text-sm hidden sm:block">Manage Team</Button>
                <button className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
                    <MoreHorizontalIcon className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};

export default ProjectHeader;