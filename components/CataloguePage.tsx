import React, { useState, useMemo } from 'react';
import { useProducts } from '../../hooks/useProducts';
import ProductCard from './catalogue/ProductCard';
import { SearchIcon } from './icons';

const CataloguePage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const { products, loading, error } = useProducts();

    const categories = useMemo(() => {
        if (loading) return ['All'];
        const uniqueCategories = [...new Set(products.map(p => p.category).filter(Boolean))];
        return ['All', ...uniqueCategories.sort()];
    }, [products, loading]);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, searchTerm, activeCategory]);

    const renderContent = () => {
        if (loading) {
            return <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading catalogue...</div>;
        }
        if (error) {
            return <div className="text-center py-20 text-red-500">{error}</div>;
        }
        if (filteredProducts.length === 0) {
            return (
                <div className="text-center py-20 col-span-full">
                    <p className="text-gray-500 dark:text-gray-400">No products found matching your criteria.</p>
                </div>
            );
        }
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        );
    }

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Product Catalogue</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Browse our curated collection of high-end furniture and decor.</p>
            </header>

            {/* Filters and Search */}
            <div className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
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

            {/* Product Grid */}
            {renderContent()}
        </div>
    );
};

export default CataloguePage;
