import React from 'react';
import { ClipboardListIcon, ImageIcon, ShoppingBagIcon, CheckSquareIcon, GitMergeIcon, FileTextIcon, PackageIcon, DollarSignIcon, SparklesIcon, RoomPlannerIcon } from '../icons';
import { ProjectView } from '../../types';


interface ProjectNavProps {
  currentView: ProjectView;
  setCurrentView: (view: ProjectView) => void;
}

const navItems = [
    { id: 'information' as const, label: 'Information', icon: <FileTextIcon className="w-5 h-5" /> },
    { id: '2d-layout' as const, label: '2D Layout', icon: <RoomPlannerIcon className="w-5 h-5" /> },
    { id: 'moodboard' as const, label: 'Moodboard', icon: <ImageIcon className="w-5 h-5" /> },
    { id: 'products' as const, label: 'Products', icon: <ShoppingBagIcon className="w-5 h-5" /> },
    { id: 'looks' as const, label: 'Looks', icon: <SparklesIcon className="w-5 h-5" /> },
    { id: 'invoices' as const, label: 'Invoices', icon: <FileTextIcon className="w-5 h-5" /> },
    { id: 'orders' as const, label: 'Orders', icon: <PackageIcon className="w-5 h-5" /> },
    { id: 'summary-sales' as const, label: 'Summary Sales', icon: <DollarSignIcon className="w-5 h-5" /> },
];

const ProjectNav: React.FC<ProjectNavProps> = ({ currentView, setCurrentView }) => {
  return (
    <div className="border-b border-gray-200 dark:border-gray-800 mt-6">
      <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
              currentView === item.id
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default ProjectNav;