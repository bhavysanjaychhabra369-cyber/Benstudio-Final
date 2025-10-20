import React from 'react';
import { SofaIcon, TableIcon, BedIcon } from '../icons'; // Assuming a simple TableIcon

// A simple square icon for chairs
const ChairIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect x="5" y="5" width="14" height="14" rx="2" />
    </svg>
);


export type FurnitureItem = {
    type: 'sofa' | 'table' | 'chair' | 'bed';
    width: number;
    height: number;
    icon: React.ReactNode;
};

const libraryItems: FurnitureItem[] = [
    { type: 'sofa', width: 180, height: 80, icon: <SofaIcon className="w-8 h-8"/> },
    { type: 'table', width: 140, height: 70, icon: <TableIcon className="w-8 h-8"/> },
    { type: 'chair', width: 50, height: 50, icon: <ChairIcon className="w-8 h-8"/> },
    { type: 'bed', width: 160, height: 200, icon: <BedIcon className="w-8 h-8"/> },
];

interface ObjectLibraryProps {
   onAddFurniture: (item: any) => void;
}

export const ObjectLibrary: React.FC<ObjectLibraryProps> = ({ onAddFurniture }) => {

    const handleDragStart = (e: React.DragEvent, item: FurnitureItem) => {
        e.dataTransfer.setData('application/json', JSON.stringify(item));
    };

    return (
        <div className="p-4 h-full overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Furniture</h3>
            <div className="grid grid-cols-2 gap-4">
                {libraryItems.map(item => (
                    <div
                        key={item.type}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item)}
                        className="flex flex-col items-center justify-center p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg cursor-grab text-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                        <div className="text-gray-600 dark:text-gray-300">{item.icon}</div>
                        <p className="mt-2 text-sm font-medium capitalize text-gray-700 dark:text-gray-200">{item.type}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};
