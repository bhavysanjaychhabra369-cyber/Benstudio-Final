
import React, { useState, useMemo } from 'react';
import { Product } from '../../types';
import ProductCard from '../catalogue/ProductCard';
import { Project } from '../../types';
import { ShoppingBagIcon, Trash2Icon, SearchIcon, XIcon } from '../icons';
import { useProducts } from '../../hooks/useProducts';
import Button from '../Button';
import { useLocalStorage } from '../../hooks/useLocalStorage';


const CartModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    selectedProducts: Product[];
    onRemoveProduct: (id: string | number) => void;
    onClearCart: () => void;
    subtotal: number;
    formatCurrency: (amount: number) => string;
}> = ({ isOpen, onClose, selectedProducts, onRemoveProduct, onClearCart, subtotal, formatCurrency }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4" 
            style={{ animation: 'modal-fade-in 0.3s ease-out' }} 
            role="dialog"
            aria-modal="true"
        >
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div 
                className="relative w-full max-w-2xl bg-white dark:bg-[#121212] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800"
                style={{ animation: 'modal-content-slide-in 0.4s cubic-bezier(0.25, 1, 0.5, 1)', maxHeight: '90vh' }}
            >
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between flex-shrink-0">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Selected Products ({selectedProducts.length})</h2>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors" aria-label="Close cart">
                        <XIcon />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-6">
                    {selectedProducts.length > 0 ? (
                        <div className="space-y-4">
                            {selectedProducts.map(product => (
                                <div key={product.id} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                                    <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="font-semibold truncate">{product.name}</p>
                                        <p className="text-sm text-indigo-500 dark:text-indigo-400">{product.price}</p>
                                    </div>
                                    <button onClick={() => onRemoveProduct(product.id)} className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                                        <Trash2Icon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                            <ShoppingBagIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                            <p>No products selected.</p>
                            <p className="text-sm">Add items from the catalogue.</p>
                        </div>
                    )}
                </div>

                {selectedProducts.length > 0 && (
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800 flex-shrink-0 space-y-4">
                        <div className="flex justify-between font-semibold text-lg">
                            <span>Subtotal</span>
                            <span>{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Button variant="secondary" onClick={onClearCart}>Clear All</Button>
                            <Button variant="primary">Create Order</Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

interface ProductGridProps {
    project: Project;
}

const ProductGrid: React.FC<ProductGridProps> = ({ project }) => {
    const [selectedProducts, setSelectedProducts] = useLocalStorage<Product[]>(`project-${project.name}-products`, []);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const { products, loading, error } = useProducts();
    const [isCartOpen, setIsCartOpen] = useState(false);

    const categories = useMemo(() => {
        if (loading) return ['All'];
        const uniqueCategories = [...new Set(products.map(p => p.category).filter(Boolean))];
        return ['All', ...uniqueCategories.sort()];
    }, [products, loading]);

    const handleAddProduct = (productToAdd: Product) => {
        setSelectedProducts(prev => {
            if (prev.find(p => p.id === productToAdd.id)) {
                return prev;
            }
            return [...prev, productToAdd];
        });
    };

    const handleRemoveProduct = (productId: string | number) => {
        setSelectedProducts(prev => prev.filter(p => p.id !== productId));
    };
    
    const parsePrice = (price: string): number => {
        return parseFloat(price.replace(/[^0-9.-]+/g,""));
    }

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }
    
    const subtotal = useMemo(() => {
        return selectedProducts.reduce((acc, item) => acc + parsePrice(item.price), 0);
    }, [selectedProducts]);
    
    const selectedProductIds = useMemo(() => new Set(selectedProducts.map(p => p.id)), [selectedProducts]);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, searchTerm, activeCategory]);

    return (
        <div>
            {/* Catalogue Section */}
            <div className="h-[calc(100vh-16rem)] flex flex-col">
                <div className="flex-shrink-0">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Catalogue</h2>
                    
                    {/* Filters and Search */}
                    <div className="mt-6 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="relative w-full md:max-w-xs">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                aria-label="Search products"
                            />
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                            {categories.map(category => (
                                <button
                                    key={category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex-shrink-0 ${
                                        activeCategory === category
                                            ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-md'
                                            : 'bg-white dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto -mr-4 pr-4">
                    {loading && <div className="text-center py-20">Loading products...</div>}
                    {error && <div className="text-center py-20 text-red-500">{error}</div>}
                    {!loading && !error && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onAdd={handleAddProduct}
                                        isSelected={selectedProductIds.has(product.id)}
                                    />
                                ))}
                            </div>
                            {filteredProducts.length === 0 && (
                                <div className="text-center py-20 col-span-full">
                                    <p className="text-gray-500 dark:text-gray-400">No products found matching your criteria.</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="fixed bottom-10 right-10 z-20 w-16 h-16 rounded-full bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
              aria-label={`View selected products (${selectedProducts.length})`}
            >
              <ShoppingBagIcon className="w-7 h-7" />
              {selectedProducts.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white ring-2 ring-white dark:ring-black">
                  {selectedProducts.length}
                </span>
              )}
            </button>

            <CartModal 
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              selectedProducts={selectedProducts}
              onRemoveProduct={handleRemoveProduct}
              onClearCart={() => setSelectedProducts([])}
              subtotal={subtotal}
              formatCurrency={formatCurrency}
            />
        </div>
    );
};

export default ProductGrid;