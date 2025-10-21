import React from 'react';
import { Product } from '../../types';

interface ProductCardProps {
    product: Product;
    onAdd?: (product: Product) => void;
    isSelected?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd, isSelected = false }) => {
    return (
        <div className="group relative bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
            <div className="aspect-square w-full overflow-hidden">
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
                <p className="mt-1 text-sm text-indigo-500 dark:text-indigo-400 font-medium">{product.price}</p>
            </div>
            {/* Add to Project Button Overlay */}
            {onAdd && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <button
                        onClick={() => !isSelected && onAdd(product)}
                        disabled={isSelected}
                        className="w-full bg-white text-gray-900 dark:bg-gray-900 dark:text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300 ease-in-out disabled:bg-green-500 disabled:text-white dark:disabled:bg-green-600 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                        {isSelected ? 'Added' : 'Add to Project'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProductCard;
