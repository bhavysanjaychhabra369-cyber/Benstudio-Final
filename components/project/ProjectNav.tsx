import React from 'react';
import { 
    FileTextIcon, 
    ImageIcon, 
    ShoppingBagIcon, 
    SparklesIcon, 
    RoomPlannerIcon, 
    PresentationIcon,
    CreditCardIcon,
    OrdersIcon,
    CoinIcon
} from '../icons';
import { ProjectView } from '../../types';


interface ProjectNavProps {
  currentView: ProjectView;
  setCurrentView: (view: ProjectView) => void;
}

const navItems = [
    { id: 'information' as const, label: 'Information', icon: <FileTextIcon className="w-5 h-5 text-sky-500" /> },
    { id: '2d-layout' as const, label: '2D Layout', icon: <RoomPlannerIcon className="w-5 h-5" /> },
    { id: 'moodboard' as const, label: 'Moodboard', icon: <ImageIcon className="w-5 h-5 text-purple-500" /> },
    { id: 'products' as const, label: 'Products', icon: <ShoppingBagIcon className="w-5 h-5 text-pink-500" /> },
    { id: 'looks' as const, label: 'Looks', icon: <SparklesIcon className="w-5 h-5 text-amber-500" /> },
    { id: 'invoices' as const, label: 'Invoices', icon: <CreditCardIcon className="w-5 h-5 text-teal-500" /> },
    { id: 'orders' as const, label: 'Orders', icon: <OrdersIcon className="w-5 h-5" /> },
    { id: 'summary-sales' as const, label: 'Summary Sales', icon: <CoinIcon className="w-5 h-5" /> },
    { id: 'presentation' as const, label: 'Presentation', icon: <PresentationIcon className="w-5 h-5 text-rose-500" /> },
];

const ProjectNav: React.FC<ProjectNavProps> = ({ currentView, setCurrentView }) => {
  return (
    <div className="">
      <nav className="flex space-x-1 overflow-x-auto" aria-label="Tabs">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm flex items-center gap-2.5 transition-colors duration-200 ${
              currentView === item.id
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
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