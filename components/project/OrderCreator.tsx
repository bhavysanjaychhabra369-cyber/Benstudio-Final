import React, { useState, useMemo, useEffect } from 'react';
import { Project, Product, Order, OrderItem } from '../../types';
import Button from '../Button';
import { supabase } from '../../lib/supabaseClient';
import { ArrowLeftIcon, ShoppingBagIcon, Trash2Icon } from '../icons';

interface OrderCreatorProps {
    project: Project;
    onCancel: () => void;
    onOrderCreated: (newOrder: Order) => void;
}

const RadioOption: React.FC<{ name: string; value: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ name, value, checked, onChange }) => (
    <label className={`flex-1 p-4 border rounded-lg cursor-pointer transition-colors ${checked ? 'bg-indigo-50 dark:bg-indigo-900/50 border-indigo-500' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'}`}>
        <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
        <span className="font-medium text-gray-900 dark:text-gray-100">{value}</span>
    </label>
);

const OrderCreator: React.FC<OrderCreatorProps> = ({ project, onCancel, onOrderCreated }) => {
    const [step, setStep] = useState(1);
    const [logisticsData, setLogisticsData] = useState({
        container_size: 'Half Container',
        destination_port: '',
        urgency: ''
    });
    const [selectedProducts, setSelectedProducts] = useState<OrderItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isProductsLoading, setIsProductsLoading] = useState(true);

    useEffect(() => {
        const fetchSelectedProducts = async () => {
            setIsProductsLoading(true);
            const { data, error } = await supabase
                .from('project_products')
                .select('product_data')
                .eq('project_id', project.id);
            
            if (error) {
                console.error("Error fetching project products for order:", error);
                alert("Could not load products for this project.");
            } else {
                setSelectedProducts(data.map(item => ({ ...item.product_data, quantity: 1 })));
            }
            setIsProductsLoading(false);
        };
        fetchSelectedProducts();
    }, [project.id]);

    const handleLogisticsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setLogisticsData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleUpdateQuantity = (productId: string | number, quantity: number) => {
        const newQuantity = Math.max(1, quantity); // Ensure quantity is at least 1
        setSelectedProducts(prevItems =>
            prevItems.map(item =>
                item.id === productId ? { ...item, quantity: newQuantity } : item
            )
        );
    };

    const handleRemoveProduct = (productId: string | number) => {
        setSelectedProducts(prevItems => prevItems.filter(item => item.id !== productId));
    };


    const parsePrice = (price: string): number => parseFloat(price.replace(/[^0-9.-]+/g,""));
    const formatCurrency = (amount: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    const subtotal = useMemo(() => {
        return selectedProducts.reduce((acc, item) => acc + parsePrice(item.price) * item.quantity, 0);
    }, [selectedProducts]);
    
    const handleSubmitOrder = async () => {
        setIsLoading(true);
        try {
            const { data: newOrder, error } = await supabase.from('orders').insert({
                project_id: project.id,
                order_ref: `BENT-${Date.now().toString().slice(-6)}`,
                customer_name: project.client,
                order_date: new Date().toISOString().split('T')[0],
                total: subtotal,
                status: 'In Review',
                order_items: selectedProducts,
                ...logisticsData
            }).select().single();

            if (error) throw error;
            if (!newOrder) throw new Error("Failed to retrieve new order after creation.");
            
            onOrderCreated(newOrder);

        } catch (error: any) {
            console.error("Error submitting order:", error);
            alert(`Failed to submit order. Make sure you have an 'orders' table in Supabase with the new logistics columns and RLS policies enabled. Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    if (step === 2) {
        return (
             <div>
                 <header className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                    <div>
                        <button onClick={() => setStep(1)} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-2">
                            <ArrowLeftIcon className="w-4 h-4" />
                            Back to Item Review
                        </button>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Logistics Preferences (Step 2 of 2)</h2>
                        <p className="mt-1 text-gray-500 dark:text-gray-400">Specify shipping and container details for this order.</p>
                    </div>
                     <Button variant="primary" onClick={handleSubmitOrder} disabled={isLoading || !logisticsData.destination_port} className="w-full md:w-auto">
                        {isLoading ? 'Submitting...' : 'Submit Order for Review'}
                    </Button>
                </header>
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-6 max-w-2xl mx-auto">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Container Size</label>
                        <div className="flex gap-4">
                            <RadioOption name="container_size" value="Half Container" checked={logisticsData.container_size === 'Half Container'} onChange={handleLogisticsChange} />
                            <RadioOption name="container_size" value="Full Container" checked={logisticsData.container_size === 'Full Container'} onChange={handleLogisticsChange} />
                        </div>
                    </div>
                    <div>
                         <label htmlFor="destination_port" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Destination Port/Country</label>
                         <input id="destination_port" name="destination_port" value={logisticsData.destination_port} onChange={handleLogisticsChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md" required />
                    </div>
                     <div>
                         <label htmlFor="urgency" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Urgency / Expected Timeline (Optional)</label>
                         <textarea id="urgency" name="urgency" value={logisticsData.urgency} onChange={handleLogisticsChange} placeholder="e.g., Required on-site by end of Q3." rows={3} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <header className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <div>
                    <button onClick={onCancel} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-2">
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to Orders
                    </button>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Order (Step 1 of 2)</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">Review and adjust the products for "{project.name}".</p>
                </div>
                <Button variant="primary" onClick={() => setStep(2)} disabled={isProductsLoading || selectedProducts.length === 0} className="w-full md:w-auto">
                    Proceed to Logistics
                </Button>
            </header>
            
            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                {isProductsLoading ? (
                     <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading products...</div>
                ) : selectedProducts.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                             <thead className="bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Product</th>
                                    <th scope="col" className="px-6 py-3">Unit Price</th>
                                    <th scope="col" className="px-6 py-3">Quantity</th>
                                    <th scope="col" className="px-6 py-3 text-right">Line Total</th>
                                    <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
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
                                        <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400">{product.price}</td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                value={product.quantity}
                                                onChange={e => handleUpdateQuantity(product.id, parseInt(e.target.value, 10))}
                                                className="w-20 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-indigo-500"
                                                min="1"
                                                aria-label={`Quantity for ${product.name}`}
                                            />
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-right">{formatCurrency(parsePrice(product.price) * product.quantity)}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => handleRemoveProduct(product.id)} className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors" aria-label={`Remove ${product.name}`}>
                                                <Trash2Icon className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="p-4 bg-gray-50 dark:bg-gray-900 text-right text-lg font-bold">
                             <span>Order Total: {formatCurrency(subtotal)}</span>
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