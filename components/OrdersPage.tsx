import React, { useState, useMemo, useEffect } from 'react';
import { Order, BulkOrderRequest } from '../types';
import { supabase } from '../lib/supabaseClient';
import { SearchIcon, ClipboardListIcon, MoreHorizontalIcon, CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon, TruckIcon, FileTextIcon, BulkOrderingIcon } from './icons';

type OrderStatusFilter = 'All' | Order['status'] | 'Pending Review';

const statusStyles: { [key: string]: string } = {
    'In Review': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-purple-500/20',
    'Pending Review': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-purple-500/20',
    Pending: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 ring-yellow-500/20',
    Shipped: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20',
    Delivered: 'bg-green-500/10 text-green-600 dark:text-green-400 ring-green-500/20',
    Cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20',
};

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[status] || statusStyles['Pending']} ring-1 ring-inset ring-current`}>
        {status}
    </span>
);

const OrdersPage: React.FC = () => {
    const [activeView, setActiveView] = useState<'standard' | 'bulk'>('standard');
    const [orders, setOrders] = useState<Order[]>([]);
    const [bulkOrders, setBulkOrders] = useState<BulkOrderRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const ordersPerPage = 7;

    useEffect(() => {
        const fetchAllOrders = async () => {
            setLoading(true);
            setError(null);
            try {
                const [ordersRes, bulkOrdersRes] = await Promise.all([
                    supabase.from('orders').select('*').order('order_date', { ascending: false }),
                    supabase.from('bulk_order_requests').select('*').order('created_at', { ascending: false })
                ]);
                
                if (ordersRes.error) throw ordersRes.error;
                setOrders(ordersRes.data || []);

                if (bulkOrdersRes.error) throw bulkOrdersRes.error;
                setBulkOrders(bulkOrdersRes.data || []);

            } catch (err: any) {
                setError("Failed to fetch orders. Please ensure tables exist and check RLS policies.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAllOrders();
    }, []);

    const stats = useMemo(() => ({
        total: orders.length,
        inReview: orders.filter(o => o.status === 'In Review').length,
        shipped: orders.filter(o => o.status === 'Shipped').length,
        pendingBulk: bulkOrders.filter(bo => bo.status === 'Pending Review').length,
    }), [orders, bulkOrders]);
    
    const filteredStandardOrders = useMemo(() => {
        return orders
            .filter(order => statusFilter === 'All' || order.status === statusFilter)
            .filter(order => 
                order.order_ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [orders, searchTerm, statusFilter]);

    const filteredBulkOrders = useMemo(() => {
        return bulkOrders
            .filter(order => statusFilter === 'All' || order.status === statusFilter)
            .filter(order => order.id.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [bulkOrders, searchTerm, statusFilter]);
    
    const paginatedItems = useMemo(() => {
        const activeList = activeView === 'standard' ? filteredStandardOrders : filteredBulkOrders;
        const startIndex = (currentPage - 1) * ordersPerPage;
        return activeList.slice(startIndex, startIndex + ordersPerPage);
    }, [activeView, filteredStandardOrders, filteredBulkOrders, currentPage]);

    const totalPages = useMemo(() => {
        const activeList = activeView === 'standard' ? filteredStandardOrders : filteredBulkOrders;
        return Math.ceil(activeList.length / ordersPerPage);
    }, [activeView, filteredStandardOrders, filteredBulkOrders]);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeView, statusFilter]);

    const handleTabClick = (view: 'standard' | 'bulk') => {
        setActiveView(view);
        setSearchTerm('');
        setStatusFilter('All');
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Orders Management</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Track and manage all customer and bulk orders.</p>
            </header>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard icon={<ClipboardListIcon />} title="Total Standard Orders" value={stats.total.toString()} />
                <StatCard icon={<FileTextIcon />} title="In Review" value={stats.inReview.toString()} />
                <StatCard icon={<TruckIcon />} title="Shipped" value={stats.shipped.toString()} />
                <StatCard icon={<BulkOrderingIcon />} title="Pending Bulk Orders" value={stats.pendingBulk.toString()} />
            </div>
            
            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                {/* Filters and Search */}
                <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="relative w-full md:max-w-xs">
                        <input
                            type="text"
                            placeholder={activeView === 'standard' ? "Search by Order Ref or Name..." : "Search by Request ID..."}
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            aria-label="Search orders"
                        />
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                        {(['All', 'In Review', 'Pending Review', 'Pending', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatusFilter[]).map(status => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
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

                {/* Tabs */}
                <div className="border-b border-gray-200 dark:border-gray-800">
                    <nav className="-mb-px flex space-x-6 px-4" aria-label="Tabs">
                        <button onClick={() => handleTabClick('standard')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${activeView === 'standard' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Standard Orders</button>
                        <button onClick={() => handleTabClick('bulk')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${activeView === 'bulk' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Bulk Requests</button>
                    </nav>
                </div>

                {/* Orders Table */}
                <div className="overflow-x-auto">
                    {activeView === 'standard' ? (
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
                                {loading ? (<tr><td colSpan={6} className="text-center p-8 text-gray-500">Loading orders...</td></tr>)
                                : error ? (<tr><td colSpan={6} className="text-center p-8 text-red-500">{error}</td></tr>)
                                : paginatedItems.map(order => (
                                    <tr key={order.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-gray-600 dark:text-gray-400">{(order as Order).order_ref}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{(order as Order).customer_name}</td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{(order as Order).order_date}</td>
                                        <td className="px-6 py-4 font-medium">{formatCurrency((order as Order).total)}</td>
                                        <td className="px-6 py-4"><OrderStatusBadge status={order.status} /></td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
                                                <MoreHorizontalIcon className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                         <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Request ID</th>
                                    <th scope="col" className="px-6 py-3">Date</th>
                                    <th scope="col" className="px-6 py-3">Items</th>
                                    <th scope="col" className="px-6 py-3">Total</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (<tr><td colSpan={6} className="text-center p-8 text-gray-500">Loading orders...</td></tr>)
                                : error ? (<tr><td colSpan={6} className="text-center p-8 text-red-500">{error}</td></tr>)
                                : paginatedItems.map(order => (
                                    <tr key={order.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-gray-600 dark:text-gray-400" title={order.id}>{order.id.substring(0, 8)}...</td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{new Date((order as BulkOrderRequest).created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{(order as BulkOrderRequest).items.length} types</td>
                                        <td className="px-6 py-4 font-medium">{formatCurrency((order as BulkOrderRequest).total_price)}</td>
                                        <td className="px-6 py-4"><OrderStatusBadge status={order.status} /></td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
                                                <MoreHorizontalIcon className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
                 {!loading && paginatedItems.length === 0 && (
                    <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                        <p>No orders found.</p>
                    </div>
                )}
                
                {/* Pagination */}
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

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; }> = ({ icon, title, value }) => (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5 backdrop-blur-sm transition-all duration-300 hover:border-gray-300 dark:hover:border-gray-700 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <div className="text-gray-500">{icon}</div>
      </div>
      <div className="mt-2">
        <p className="text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
);


export default OrdersPage;