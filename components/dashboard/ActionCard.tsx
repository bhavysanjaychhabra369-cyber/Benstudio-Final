import React from 'react';
import { PlusIcon } from '../icons';

interface ActionCardProps {
  icon: React.ReactNode;
  title: string;
  onClick?: () => void;
}

const ActionCard: React.FC<ActionCardProps> = ({ icon, title, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="group relative w-full flex flex-col items-center justify-center bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center backdrop-blur-sm transition-all duration-300 hover:border-gray-300 dark:hover:border-gray-700 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-black hover:shadow-lg hover:shadow-indigo-500/10"
    >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-all duration-300 group-hover:bg-indigo-600 group-hover:text-white dark:bg-gray-800 dark:text-gray-400">
            {icon}
        </div>
        <p className="font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-300">{title}</p>
        <div className="absolute top-4 right-4 text-gray-400 dark:text-gray-600 group-hover:text-gray-500 dark:group-hover:text-gray-400 transition-colors duration-300">
            <PlusIcon />
        </div>
    </button>
  );
};

export default ActionCard;