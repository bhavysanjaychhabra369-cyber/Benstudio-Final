import React, { useState, useMemo, useEffect } from 'react';
import { SearchIcon, MoreHorizontalIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '../icons';
import { Project, Order } from '../../types';
import { supabase } from '../../lib/supabaseClient';
import Button from '../Button';
import OrderCreator from './OrderCreator';
import OrderStatusTracker from './OrderStatusTracker';

type OrderStatusFilter = 'All' | 'In Review' | 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

const statusStyles: { [key in Order['status']]: string } = {
    'In Review': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-purple-500/20',
    Pending: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 ring-yellow-500/20',
    Shipped: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20',
    Delivered: 'bg-green-500/10 text-green-600 dark:text-green-400 ring-green-500/20',
    Cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20',
};

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const OrderStatusBadge: React.FC<{ status: Order['status'] }> = ({ status }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]} ring-1 ring-inset ring-current`}>
        {status}
    </span>
);

interface ProjectOrdersProps {
  project: Project;
}

const ProjectOrders: React.FC<ProjectOrdersProps> = ({ project }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const ordersPerPage = 7;

    const fetchOrders = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error: dbError } = await supabase
                .from('orders')
                .select('*')
                .eq('project_id', project.id)
                .order('order_date', { ascending: false });

            if (dbError) throw dbError;
            setOrders(data || []);
        } catch (err: any) {
            setError("Failed to fetch orders from the database. Please ensure an 'orders' table exists.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [project.id]);

    const filteredOrders = useMemo(() => {
        return orders
            .filter(order => statusFilter === 'All' || order.status === statusFilter)
            .filter(order =>
                order.order_ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [orders, searchTerm, statusFilter]);

    const paginatedOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * ordersPerPage;
        return filteredOrders.slice(startIndex, startIndex + ordersPerPage);
    }, [filteredOrders, currentPage, ordersPerPage]);

    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

    if (isCreatingOrder) {
        return <OrderCreator 
            project={project} 
            onCancel={() => setIsCreatingOrder(false)} 
            onOrderCreated={(newOrder) => {
                setIsCreatingOrder(false);
                fetchOrders(); // Refetch list in background
                setSelectedOrder(newOrder); // Immediately show the new order's status page
            }} 
        />
    }
    
    if (selectedOrder) {
        return <OrderStatusTracker order={selectedOrder} onBack={() => setSelectedOrder(null)} />
    }

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                 <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Orders for {project.name}</h2>
                 <Button variant="primary" onClick={() => setIsCreatingOrder(true)} className="w-full md:w-auto">
                    <PlusIcon className="w-4 h-4 mr-2" />
                    Start New Order
                </Button>
            </div>
            
            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="relative w-full md:max-w-xs">
                        <input
                            type="text"
                            placeholder="Search by Order Ref or Name..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            aria-label="Search project orders"
                        />
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                        {(['All', 'In Review', 'Pending', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatusFilter[]).map(status => (
                            <button
                                key={status}
                                onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
                                className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex-shrink-0 ${
                                    statusFilter === status
                                        ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-sm'
                                        : 'bg-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800'
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                            <tr>
                                <th scope="col" className="px-6 py-3">Order Ref</th>
                                <th scope="col" className="px-6 py-3">Customer</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Total</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && <tr><td colSpan={6} className="text-center p-8 text-gray-500">Loading orders...</td></tr>}
                            {error && <tr><td colSpan={6} className="text-center p-8 text-red-500">{error}</td></tr>}
                            {!loading && !error && paginatedOrders.map(order => (
                                <tr key={order.id} onClick={() => setSelectedOrder(order)} className="cursor-pointer border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-indigo-600 dark:text-indigo-400">{order.order_ref}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{order.customer_name}</td>
                                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{order.order_date}</td>
                                    <td className="px-6 py-4 font-medium">{formatCurrency(order.total)}</td>
                                    <td className="px-6 py-4"><OrderStatusBadge status={order.status} /></td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors" onClick={(e) => e.stopPropagation()}>
                                            <MoreHorizontalIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {!loading && !error && filteredOrders.length === 0 && (
                    <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                        <p>No orders found for this project.</p>
                    </div>
                )}

                {totalPages > 1 && (
                     <div className="p-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-800">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                            <ChevronLeftIcon className="w-4 h-4"/> Previous
                        </button>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                            Page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{totalPages}</span>
                        </span>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                            Next <ChevronRightIcon className="w-4 h-4"/>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectOrders;