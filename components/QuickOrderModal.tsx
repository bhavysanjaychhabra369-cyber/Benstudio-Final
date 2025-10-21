import React, { useState, useMemo, useEffect } from 'react';
// FIX: productData.ts does not export sampleProducts or Product type.
// Product type should be imported from types.ts and products should be fetched with useProducts hook.
import { Product } from '../types';
import { useProducts } from '../hooks/useProducts';
import { SearchIcon, Trash2Icon, XIcon, PackageIcon } from './icons';
import Button from './Button';

interface OrderItem extends Product {
    quantity: number;
}

interface QuickOrderModalProps {
    onClose: () => void;
}

const QuickOrderModal: React.FC<QuickOrderModalProps> = ({ onClose }) => {
    const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<Product[]>([]);
    // FIX: useProducts hook to fetch products
    const { products: sampleProducts } = useProducts();

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setSearchResults([]);
            return;
        }
        const results = sampleProducts.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.sku.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setSearchResults(results);
    }, [searchTerm, sampleProducts]);

    const parsePrice = (price: string): number => {
        return parseFloat(price.replace(/[^0-9.-]+/g, ""));
    }

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }

    const handleAddItem = (product: Product) => {
        setOrderItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === product.id);
            if (existingItem) {
                return prevItems.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevItems, { ...product, quantity: 1 }];
        });
        setSearchTerm('');
        setSearchResults([]);
    };

    // FIX: productId can be string or number based on Product type
    const handleUpdateQuantity = (productId: string | number, quantity: number) => {
        const newQuantity = Math.max(0, quantity);
        setOrderItems(prevItems =>
            prevItems.map(item =>
                item.id === productId ? { ...item, quantity: newQuantity } : item
            ).filter(item => item.quantity > 0)
        );
    };

    // FIX: productId can be string or number based on Product type
    const handleRemoveItem = (productId: string | number) => {
        setOrderItems(prevItems => prevItems.filter(item => item.id !== productId));
    };

    const orderSummary = useMemo(() => {
        const subtotal = orderItems.reduce((acc, item) => acc + parsePrice(item.price) * item.quantity, 0);
        const tax = subtotal * 0.08; // 8% tax
        const total = subtotal + tax;
        return { subtotal, tax, total };
    }, [orderItems]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ animation: 'modal-fade-in 0.3s ease-out' }}
            role="dialog"
            aria-modal="true"
        >
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div
                className="relative w-full max-w-5xl bg-white dark:bg-[#121212] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800"
                style={{ animation: 'modal-content-slide-in 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}
            >
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <PackageIcon />
                        Quick Order
                    </h3>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors" aria-label="Close modal">
                        <XIcon />
                    </button>
                </div>

                <div className="p-6 flex-grow overflow-y-auto" style={{ maxHeight: '70vh' }}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="relative">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search by product name or SKU..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                        aria-label="Search products"
                                    />
                                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                </div>
                                {searchResults.length > 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {searchResults.map(product => (
                                            <button
                                                key={product.id}
                                                onClick={() => handleAddItem(product)}
                                                className="w-full text-left px-4 py-3 flex items-center gap-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                            >
                                                <img src={product.imageUrl} alt={product.name} className="w-10 h-10 object-cover rounded-md" />
                                                <div>
                                                    <p className="font-medium text-gray-800 dark:text-gray-200">{product.name}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{product.sku}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                                {orderItems.length > 0 ? (
                                    <div className="overflow-auto max-h-[40vh]">
                                        <table className="w-full text-sm text-left">
                                            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                                                <tr>
                                                    <th scope="col" className="px-4 py-3">Product</th>
                                                    <th scope="col" className="px-4 py-3">Qty</th>
                                                    <th scope="col" className="px-4 py-3 text-right">Total</th>
                                                    <th scope="col" className="px-4 py-3"><span className="sr-only">Remove</span></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {orderItems.map(item => (
                                                    <tr key={item.id} className="border-b dark:border-gray-800">
                                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                            <div className="flex items-center gap-3">
                                                                <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded-lg" />
                                                                <div>
                                                                    <p className="truncate w-40">{item.name}</p>
                                                                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.sku}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <input
                                                                type="number"
                                                                value={item.quantity}
                                                                onChange={e => handleUpdateQuantity(item.id, parseInt(e.target.value, 10))}
                                                                className="w-16 p-1 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500 text-center"
                                                                min="1"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-right">{formatCurrency(parsePrice(item.price) * item.quantity)}</td>
                                                        <td className="px-4 py-3 text-right">
                                                            <button onClick={() => handleRemoveItem(item.id)} className="p-2 text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Remove item">
                                                                <Trash2Icon className="w-4 h-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                                        <p>Your order list is empty.</p>
                                        <p className="text-sm">Use the search bar to add products.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-1">
                            <div className="sticky top-0 bg-gray-50 dark:bg-gray-900/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Order Summary</h3>
                                <div className="space-y-2 border-b dark:border-gray-800 pb-4">
                                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(orderSummary.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                        <span>Taxes (8%)</span>
                                        <span>{formatCurrency(orderSummary.tax)}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-2">
                                    <span>Total</span>
                                    <span>{formatCurrency(orderSummary.total)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button
                        variant="primary"
                        onClick={() => { alert('Order Placed! (This is a demo)'); onClose(); }}
                        disabled={orderItems.length === 0}
                    >
                        Place Order
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default QuickOrderModal;
