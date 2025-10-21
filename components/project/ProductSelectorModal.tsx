import React, { useState, useMemo } from 'react';
import { Product } from '../../types';
import { useProducts } from '../../hooks/useProducts';
import { XIcon, SearchIcon } from '../icons';

interface ProductSelectorModalProps {
    onClose: () => void;
    onProductSelected: (product: Product) => void;
}

const ProductSelectorModal: React.FC<ProductSelectorModalProps> = ({ onClose, onProductSelected }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const { products, loading, error } = useProducts();

    const filteredProducts = useMemo(() => {
        return products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [products, searchTerm]);

    const handleSelect = (product: Product) => {
        onProductSelected(product);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ animation: 'modal-fade-in 0.3s ease-out' }}>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-2xl bg-white dark:bg-[#121212] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800" style={{ animation: 'modal-content-slide-in 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}>
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Product to Moodboard</h3>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"><XIcon /></button>
                </div>
                <div className="p-4">
                    <div className="relative">
                         <input type="text" placeholder="Search products..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg" disabled={loading} />
                         <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                </div>
                <div className="p-4 flex-grow overflow-y-auto max-h-[50vh]">
                    {loading && <div className="text-center text-gray-500">Loading products...</div>}
                    {error && <div className="text-center text-red-500">{error}</div>}
                    {!loading && !error && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {filteredProducts.map(product => (
                                <button key={product.id} onClick={() => handleSelect(product)} className="group text-left space-y-2">
                                    <div className="aspect-square w-full bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border-2 border-transparent group-hover:border-indigo-500 transition-all">
                                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium truncate">{product.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{product.price}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                     {!loading && filteredProducts.length === 0 && <div className="text-center text-gray-500">No products found.</div>}
                </div>
            </div>
        </div>
    );
};

export default ProductSelectorModal;
