import React, { useState, useMemo } from 'react';
import { sampleProducts, Product } from '../catalogue/productData';
import ProductCard from '../catalogue/ProductCard';
import { Project } from '../../types';
import { ShoppingBagIcon, Trash2Icon, SearchIcon } from '../icons';

// Local Storage Hook
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };
  return [storedValue, setValue];
}

const categories = ['All', 'Furniture', 'Lighting', 'Textiles', 'Decor'];

interface ProductGridProps {
    project: Project;
}

const ProductGrid: React.FC<ProductGridProps> = ({ project }) => {
    const [selectedProducts, setSelectedProducts] = useLocalStorage<Product[]>(`project-${project.name}-products`, []);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const handleAddProduct = (productToAdd: Product) => {
        setSelectedProducts(prev => {
            if (prev.find(p => p.id === productToAdd.id)) {
                return prev;
            }
            return [...prev, productToAdd];
        });
    };

    const handleRemoveProduct = (productId: number) => {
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
        return sampleProducts.filter(product => {
            const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [searchTerm, activeCategory]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Catalogue Section */}
            <div className="lg:col-span-2 space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Catalogue</h2>
                
                {/* Filters and Search */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
            </div>

            {/* Selected Products Section */}
            <div className="lg:col-span-1 sticky top-24">
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Selected Products ({selectedProducts.length})</h2>
                    {selectedProducts.length > 0 ? (
                        <div className="space-y-4">
                            <div className="max-h-[45vh] overflow-y-auto space-y-3 pr-2 -mr-2">
                                {selectedProducts.map(product => (
                                    <div key={product.id} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                                        <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                                        <div className="flex-grow min-w-0">
                                            <p className="font-semibold truncate">{product.name}</p>
                                            <p className="text-sm text-indigo-500 dark:text-indigo-400">{product.price}</p>
                                        </div>
                                        <button onClick={() => handleRemoveProduct(product.id)} className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                                            <Trash2Icon className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between font-semibold">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
                            <ShoppingBagIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                            <p>No products selected.</p>
                            <p className="text-sm">Add items from the catalogue.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductGrid;
