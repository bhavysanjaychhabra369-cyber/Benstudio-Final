import React from 'react';
import { Project, ActiveView } from '../../types';
import { allProjects } from '../../data/projectData';

const recentProjects = allProjects.slice(0, 5);

interface InfoListProps {
  onItemClick: (project: Project) => void;
  onSetActiveView: (view: ActiveView) => void;
}

const InfoList: React.FC<InfoListProps> = ({ onItemClick, onSetActiveView }) => {
  return (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 backdrop-blur-sm h-full">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Projects</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            You have {allProjects.filter(p => p.status === 'In Progress').length} projects in progress.
          </p>
        </div>
        <button 
          onClick={() => onSetActiveView('projects')}
          className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
            View All
        </button>
      </div>
      <div className="mt-4 flow-root">
        <ul role="list" className="-my-5 divide-y divide-gray-200 dark:divide-gray-800">
          {recentProjects.map((project) => (
            <li key={project.name} className="py-2">
              <button
                onClick={() => onItemClick(project)}
                className="w-full text-left group transition-all duration-200 p-2 -m-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label={`View project: ${project.name}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <span className={`h-2.5 w-2.5 rounded-full ${project.color}`} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{project.name}</p>
                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">{project.client}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{project.budget}</p>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default InfoList;