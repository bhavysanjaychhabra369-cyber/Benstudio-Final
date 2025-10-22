import React from 'react';
import { Product } from '../../types';

interface ProductCardProps {
    product: Product;
    onAdd?: (product: Product) => void;
    onCustomize?: (product: Product) => void;
    isSelected?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd, onCustomize, isSelected = false }) => {
    const isCustom = product.is_customized;
    const displayImageUrl = product.customized_image_url || product.imageUrl;

    return (
        <div className="group relative bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
            {isCustom && (
                <div className="absolute top-2 right-2 z-10 bg-indigo-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">CUSTOM</div>
            )}
            <div className="aspect-square w-full overflow-hidden">
                <img src={displayImageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
                <p className="mt-1 text-sm text-indigo-500 dark:text-indigo-400 font-medium">{product.price}</p>
            </div>
            {/* Action Buttons Overlay */}
            {(onAdd || onCustomize) && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <div className="w-full flex gap-2 transform translate-y-4 group-hover:translate-y-0 duration-300 ease-in-out">
                        {onCustomize && !isCustom && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onCustomize(product); }}
                                className="flex-1 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100 font-semibold py-2 px-3 rounded-lg text-sm transition-colors hover:bg-gray-300 dark:hover:bg-gray-600"
                            >
                                Customize
                            </button>
                        )}
                        {onAdd && (
                            <button
                                onClick={(e) => { e.stopPropagation(); if (!isSelected) onAdd(product); }}
                                disabled={isSelected}
                                className="flex-1 bg-white text-gray-900 dark:bg-gray-900 dark:text-white font-semibold py-2 px-3 rounded-lg text-sm transition-colors disabled:bg-green-500 disabled:text-white dark:disabled:bg-green-600 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-gray-700"
                            >
                                {isSelected ? 'Added' : 'Add to Project'}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductCard;