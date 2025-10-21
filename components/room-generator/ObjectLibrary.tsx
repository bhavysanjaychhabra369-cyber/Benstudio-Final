import React from 'react';
import { Product } from '../../types';

interface ObjectLibraryProps {
    products: Product[];
    loading: boolean;
}

const ObjectLibrary: React.FC<ObjectLibraryProps> = ({ products, loading }) => {
    const handleDragStart = (e: React.DragEvent, product: Product) => {
        e.dataTransfer.setData('application/json', JSON.stringify(product));
        e.dataTransfer.effectAllowed = 'copy';
    };

    if (loading) {
        return <div className="text-center text-sm text-gray-500">Loading library...</div>;
    }

    return (
        <div className="space-y-2 h-full overflow-y-auto pr-2 -mr-2">
            {products.map(p => (
                <div 
                    key={p.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, p)}
                    className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-transparent hover:border-indigo-500 cursor-grab transition-all"
                >
                    <img src={p.imageUrl} className="w-12 h-12 rounded-md object-cover flex-shrink-0" alt={p.name} />
                    <div>
                         <p className="flex-grow text-sm font-medium">{p.name}</p>
                         <p className="text-xs text-gray-500 dark:text-gray-400">{p.price}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ObjectLibrary;
