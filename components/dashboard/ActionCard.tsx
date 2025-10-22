import React from 'react';
import { ChevronRightIcon } from '../icons';

interface ActionCardProps {
  icon: React.ReactNode;
  title: string;
  number: string;
  color: string;
  description?: string;
  hasArrow?: boolean;
  onClick?: () => void;
}

const ActionCard: React.FC<ActionCardProps> = ({ icon, title, number, color, description, hasArrow, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`group relative w-full h-80 md:h-96 rounded-3xl p-6 md:p-8 text-left flex flex-col justify-end overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl focus:outline-none focus:ring-4 ring-offset-2 ring-offset-black dark:ring-offset-gray-900 focus:ring-white/50 ${color}`}
    >
      {/* Large Icon in the background */}
      <div className="absolute top-6 left-6 w-24 h-24 text-black/10 dark:text-black/20 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-2 group-hover:rotate-[-5deg]">
        {icon}
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-end">
          <div>
            <p className="font-semibold text-lg">{number}.</p>
            <h3 className="text-3xl font-bold mt-1">{title}</h3>
          </div>
           {hasArrow && (
            <div className="w-12 h-12 mb-1 rounded-full border border-black/20 flex items-center justify-center transition-all duration-300 group-hover:translate-x-1 group-hover:bg-black/10 group-hover:border-black/30">
              <ChevronRightIcon className="w-6 h-6" />
            </div>
          )}
        </div>
        {description && <p className="text-base mt-3 opacity-70 max-w-xs">{description}</p>}
      </div>
    </button>
  );
};

export default ActionCard;