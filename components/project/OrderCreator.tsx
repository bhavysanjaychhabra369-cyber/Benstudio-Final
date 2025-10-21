import React, { useState, useMemo } from 'react';
import { Project, Product, Order } from '../../types';
import Button from '../Button';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { supabase } from '../../lib/supabaseClient';
import { ArrowLeftIcon, ShoppingBagIcon } from '../icons';

interface OrderCreatorProps {
    project: Project;
    onCancel: () => void;
    onOrderCreated: (newOrder: Order) => void;
}

const OrderCreator: React.FC<OrderCreatorProps> = ({ project, onCancel, onOrderCreated }) => {
    const [selectedProducts] = useLocalStorage<Product[]>(`project-${project.name}-products`, []);
    const [isLoading, setIsLoading] = useState(false);

    const parsePrice = (price: string): number => parseFloat(price.replace(/[^0-9.-]+/g,""));
    const formatCurrency = (amount: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    const subtotal = useMemo(() => {
        return selectedProducts.reduce((acc, item) => acc + parsePrice(item.price), 0);
    }, [selectedProducts]);
    
    const handleSubmitOrder = async () => {
        setIsLoading(true);
        try {
            // Mock tracking details for shipped/delivered statuses
            const randomStatus: Order['status'] = ['Pending', 'Shipped', 'Delivered'][Math.floor(Math.random() * 3)] as Order['status'];
            let trackingDetails: Partial<Order> = {};
            if (randomStatus === 'Shipped' || randomStatus === 'Delivered') {
                trackingDetails.courier = 'FedEx';
                trackingDetails.tracking_number = `FX${Date.now().toString().slice(-10)}`;
            }

            const { data: newOrder, error } = await supabase.from('orders').insert({
                project_id: project.id,
                order_ref: `BENT-${Date.now().toString().slice(-6)}`,
                customer_name: project.client,
                order_date: new Date().toISOString().split('T')[0],
                total: subtotal,
                status: randomStatus, // Use random status for demo
                ...trackingDetails
            }).select().single();

            if (error) throw error;
            if (!newOrder) throw new Error("Failed to retrieve new order after creation.");
            
            onOrderCreated(newOrder);

        } catch (error: any) {
            console.error("Error submitting order:", error);
            alert(`Failed to submit order. Make sure you have an 'orders' table in Supabase with RLS policies enabled for inserts. You may need to add 'tracking_number' and 'courier' columns. Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <header className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <div>
                    <button onClick={onCancel} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-2">
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to Orders
                    </button>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Order</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">Review the products selected for "{project.name}".</p>
                </div>
                <Button variant="primary" onClick={handleSubmitOrder} disabled={isLoading || selectedProducts.length === 0} className="w-full md:w-auto">
                    {isLoading ? 'Submitting...' : 'Submit Order to Bent HQ'}
                </Button>
            </header>
            
            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                {selectedProducts.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                             <thead className="bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Product</th>
                                    <th scope="col" className="px-6 py-3">SKU</th>
                                    <th scope="col" className="px-6 py-3 text-right">Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedProducts.map(product => (
                                    <tr key={product.id} className="border-b dark:border-gray-800">
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            <div className="flex items-center gap-3">
                                                <img src={product.imageUrl} alt={product.name} className="w-12 h-12 object-cover rounded-lg" />
                                                <p>{product.name}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400">{product.sku}</td>
                                        <td className="px-6 py-4 font-semibold text-right">{product.price}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="p-4 bg-gray-50 dark:bg-gray-900 text-right text-lg font-bold">
                             <span>Total: {formatCurrency(subtotal)}</span>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                        <ShoppingBagIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <h3 className="font-semibold text-lg text-gray-700 dark:text-gray-300">No products selected</h3>
                        <p className="mt-1">Go to the 'Products' tab to add items to this project before creating an order.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderCreator;