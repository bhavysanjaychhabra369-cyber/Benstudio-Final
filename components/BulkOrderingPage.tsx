import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { useProducts } from '../../hooks/useProducts';
import { SearchIcon, PlusIcon, MinusIcon, Trash2Icon } from './icons';
import Button from './Button';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

interface OrderItem extends Product {
    quantity: number;
}

const QuantityControl: React.FC<{
    quantity: number;
    onQuantityChange: (newQuantity: number) => void;
}> = ({ quantity, onQuantityChange }) => {
    const handleDecrement = () => onQuantityChange(Math.max(0, quantity - 1));
    const handleIncrement = () => onQuantityChange(quantity + 1);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value, 10);
        onQuantityChange(isNaN(val) || val < 0 ? 0 : val);
    };

    if (quantity === 0) {
        return (
            <Button variant="secondary" className="w-full text-sm py-2" onClick={handleIncrement}>
                Add to Order
            </Button>
        );
    }

    return (
        <div className="flex items-center justify-center gap-2">
            <button onClick={handleDecrement} className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                {quantity === 1 ? <Trash2Icon className="w-4 h-4 text-red-500" /> : <MinusIcon className="w-4 h-4" />}
            </button>
            <input
                type="number"
                value={quantity}
                onChange={handleChange}
                className="w-12 text-center font-semibold bg-transparent focus:outline-none"
                aria-label="Item quantity"
            />
            <button onClick={handleIncrement} className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                <PlusIcon className="w-4 h-4" />
            </button>
        </div>
    );
};


const BulkOrderingPage: React.FC = () => {
    const { user } = useAuth();
    const [quantities, setQuantities] = useState<Record<string | number, number>>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const { products, loading: productsLoading, error: productsError } = useProducts();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);


    const categories = useMemo(() => {
        if (productsLoading) return ['All'];
        const uniqueCategories = [...new Set(products.map(p => p.category).filter(Boolean))];
        return ['All', ...uniqueCategories.sort()];
    }, [products, productsLoading]);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.sku.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, searchTerm, activeCategory]);

    const handleQuantityChange = (productId: string | number, newQuantity: number) => {
        setQuantities(prev => {
            const newQuantities = { ...prev };
            if (newQuantity > 0) {
                newQuantities[productId] = newQuantity;
            } else {
                delete newQuantities[productId];
            }
            return newQuantities;
        });
    };

    const orderItems = useMemo((): OrderItem[] => {
        return Object.entries(quantities).map(([productId, quantity]) => {
            const product = products.find(p => String(p.id) === productId);
            return { ...product!, quantity };
        }).filter(item => item.id); // Filter out any undefined products
    }, [quantities, products]);

    const parsePrice = (price: string): number => {
        return parseFloat(price.replace(/[^0-9.-]+/g, ""));
    };

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const orderSummary = useMemo(() => {
        const subtotal = orderItems.reduce((acc, item) => acc + parsePrice(item.price) * item.quantity, 0);
        const tax = subtotal * 0.08; // 8% tax
        const total = subtotal + tax;
        return { subtotal, tax, total };
    }, [orderItems]);

    const handleClearOrder = () => {
        setQuantities({});
    };

    const handleRequestOrder = async () => {
        if (!user) {
            setSubmitMessage({ type: 'error', text: "You must be logged in to place an order." });
            return;
        }
        if (orderItems.length === 0) {
            setSubmitMessage({ type: 'error', text: "Your order is empty." });
            return;
        }

        setIsSubmitting(true);
        setSubmitMessage(null);

        const { error } = await supabase.from('bulk_order_requests').insert({
            user_id: user.id,
            items: orderItems,
            total_price: orderSummary.total,
            status: 'Pending Review'
        });

        setIsSubmitting(false);

        if (error) {
            console.error("Error submitting order request:", error);
            setSubmitMessage({ type: 'error', text: `Error: ${error.message}. Please try again.` });
        } else {
            setSubmitMessage({ type: 'success', text: "Success! Your order request has been submitted." });
            setTimeout(() => {
                setQuantities({});
                setSubmitMessage(null);
            }, 3000);
        }
    };
    
    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Bulk Order Creator</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Browse the catalogue and select quantities for your order.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main content: catalogue */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="relative w-full md:max-w-xs">
                            <input
                                type="text"
                                placeholder={productsLoading ? "Loading..." : "Search products..."}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                disabled={productsLoading}
                            />
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                            {categories.map(category => (
                                <button
                                    key={category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex-shrink-0 ${activeCategory === category ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-md' : 'bg-white dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50'}`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {productsLoading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-gray-200 dark:bg-gray-800 rounded-xl h-80 animate-pulse"></div>)}
                        {productsError && <div className="col-span-full text-center text-red-500">{productsError}</div>}
                        {!productsLoading && !productsError && filteredProducts.map(product => (
                            <div key={product.id} className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden flex flex-col">
                                <div className="aspect-square w-full overflow-hidden">
                                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex-grow">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{product.sku}</p>
                                    <p className="mt-1 text-sm text-indigo-500 dark:text-indigo-400 font-medium">{product.price}</p>
                                </div>
                                <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                                    <QuantityControl
                                        quantity={quantities[product.id] || 0}
                                        onQuantityChange={(newQty) => handleQuantityChange(product.id, newQty)}
                                    />
                                </div>
                            </div>
                        ))}
                         {!productsLoading && filteredProducts.length === 0 && (
                            <div className="col-span-full text-center py-20 text-gray-500 dark:text-gray-400">
                                <p>No products found.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Side panel: order summary */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-4">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Order Request Summary</h3>
                        
                        {orderItems.length > 0 ? (
                            <>
                                <div className="space-y-3 max-h-64 overflow-y-auto pr-2 -mr-2">
                                    {orderItems.map(item => (
                                        <div key={item.id} className="flex justify-between items-center text-sm">
                                            <div>
                                                <p className="font-medium text-gray-800 dark:text-gray-200 truncate w-40">{item.name}</p>
                                                <p className="text-gray-500 dark:text-gray-400">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="font-semibold">{formatCurrency(parsePrice(item.price) * item.quantity)}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-2 border-t dark:border-gray-800 pt-4">
                                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(orderSummary.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                        <span>Taxes (8%)</span>
                                        <span>{formatCurrency(orderSummary.tax)}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white pt-2 border-t dark:border-gray-800 mt-2">
                                    <span>Total</span>
                                    <span>{formatCurrency(orderSummary.total)}</span>
                                </div>
                                <div className="pt-4 space-y-3">
                                    {submitMessage && (
                                        <div className={`text-sm text-center p-2 rounded-lg ${submitMessage.type === 'success' ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200'}`}>
                                            {submitMessage.text}
                                        </div>
                                    )}
                                    <Button
                                        variant="primary"
                                        className="w-full"
                                        onClick={handleRequestOrder}
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? 'Submitting...' : 'Request Order'}
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        className="w-full"
                                        onClick={handleClearOrder}
                                    >
                                        Clear Order
                                    </Button>
                                </div>
                            </>
                        ) : (
                             <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                                <p>No items added yet.</p>
                                <p className="text-sm">Select quantities from the catalogue to build your order.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BulkOrderingPage;