import React, { useState, useMemo, useEffect } from 'react';
import { Product, Project, ProjectProduct } from '../../types';
import ProductCard from '../catalogue/ProductCard';
import { ShoppingBagIcon, Trash2Icon, SearchIcon, XIcon } from '../icons';
import { useProducts } from '../../hooks/useProducts';
import Button from '../Button';
import { supabase } from '../../lib/supabaseClient';


const CartModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    selectedProducts: ProjectProduct[];
    onRemoveProduct: (recordId: number) => void;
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
                            {selectedProducts.map(record => (
                                <div key={record.id} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                                    <img src={record.product_data.customized_image_url || record.product_data.imageUrl} alt={record.product_data.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="font-semibold truncate">{record.product_data.name}</p>
                                        <p className="text-sm text-indigo-500 dark:text-indigo-400">{record.product_data.price}</p>
                                    </div>
                                    <button onClick={() => onRemoveProduct(record.id)} className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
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
    onCustomizeProduct: (product: Product) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({ project, onCustomizeProduct }) => {
    const [projectProducts, setProjectProducts] = useState<ProjectProduct[]>([]);
    const [isProductsLoading, setIsProductsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const { products, loading, error } = useProducts();
    const [isCartOpen, setIsCartOpen] = useState(false);
    
    const fetchProjectProducts = async () => {
        setIsProductsLoading(true);
        const { data, error } = await supabase
            .from('project_products')
            .select('*')
            .eq('project_id', project.id);
        
        if (error) {
            console.error("Error fetching selected products:", error);
        } else {
            setProjectProducts(data || []);
        }
        setIsProductsLoading(false);
    };

    useEffect(() => {
        fetchProjectProducts();
    }, [project.id]);

    const customProducts = useMemo(() => {
        return projectProducts
            .filter(pp => pp.product_data.is_customized)
            .map(pp => ({ ...pp.product_data, id: pp.id }));
    }, [projectProducts]);

    const standardProductIds = useMemo(() => {
        const standardIds = new Set<string | number>();
        projectProducts.forEach(pp => {
            if (!pp.product_data.is_customized) {
                standardIds.add(pp.product_data.id);
            }
        });
        return standardIds;
    }, [projectProducts]);


    const categories = useMemo(() => {
        if (loading) return ['All'];
        const uniqueCategories = [...new Set(products.map(p => p.category).filter(Boolean))];
        return ['All', ...uniqueCategories.sort()];
    }, [products, loading]);

    const handleAddProduct = async (productToAdd: Product) => {
        if (standardProductIds.has(productToAdd.id)) {
            return;
        }

        const { data, error } = await supabase
            .from('project_products')
            .insert({ project_id: project.id, product_data: productToAdd })
            .select()
            .single();
        
        if (error) {
            console.error("Error adding product:", error);
            alert("Failed to add product. Please check your 'project_products' table and RLS policies.");
        } else if (data) {
            setProjectProducts(prev => [...prev, data]);
        }
    };

    const handleRemoveProduct = async (recordId: number) => {
        setProjectProducts(prev => prev.filter(p => p.id !== recordId)); 
        const { error } = await supabase
            .from('project_products')
            .delete()
            .eq('id', recordId);
        
        if (error) {
            console.error("Error removing product:", error);
            fetchProjectProducts(); // Re-fetch to rollback state
        }
    };
    
    const parsePrice = (price: string): number => parseFloat(price.replace(/[^0-9.-]+/g,""));
    const formatCurrency = (amount: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    
    const subtotal = useMemo(() => {
        return projectProducts.reduce((acc, item) => acc + parsePrice(item.product_data.price), 0);
    }, [projectProducts]);
    
    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, searchTerm, activeCategory]);

    return (
        <div>
            <div className="h-[calc(100vh-12rem)] flex flex-col">
                <div className="flex-shrink-0">
                    <div className="flex justify-between items-center">
                         <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h2>
                    </div>
                     <div className="mt-6 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="relative w-full md:max-w-xs">
                            <input type="text" placeholder="Search catalogue..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" aria-label="Search products"/>
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                            {categories.map(category => ( <button key={category} onClick={() => setActiveCategory(category)} className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex-shrink-0 ${ activeCategory === category ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-md' : 'bg-white dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50' }`}>{category}</button>))}
                        </div>
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto -mr-4 pr-4">
                    {(loading || isProductsLoading) && <div className="text-center py-20">Loading...</div>}
                    {error && <div className="text-center py-20 text-red-500">{error}</div>}
                    {!loading && !error && (
                        <>
                            {customProducts.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Custom Products</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                        {customProducts.map(product => ( <ProductCard key={product.id} product={product} /> ))}
                                    </div>
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Catalogue</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                {filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onAdd={handleAddProduct}
                                        onCustomize={onCustomizeProduct}
                                        isSelected={standardProductIds.has(product.id)}
                                    />
                                ))}
                            </div>
                            {filteredProducts.length === 0 && (
                                <div className="text-center py-20 col-span-full"><p className="text-gray-500 dark:text-gray-400">No products found.</p></div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <button onClick={() => setIsCartOpen(true)} className="fixed bottom-10 right-10 z-20 w-16 h-16 rounded-full bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform" aria-label={`View selected products (${projectProducts.length})`}>
              <ShoppingBagIcon className="w-7 h-7" />
              {projectProducts.length > 0 && ( <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white ring-2 ring-white dark:ring-black">{projectProducts.length}</span> )}
            </button>

            <CartModal 
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              selectedProducts={projectProducts}
              onRemoveProduct={handleRemoveProduct}
              onClearCart={() => {}} // This will need a mass delete implementation
              subtotal={subtotal}
              formatCurrency={formatCurrency}
            />
        </div>
    );
};

export default ProductGrid;