import React, { useState, useMemo } from 'react';
import { sampleOrders, Order } from '../../data/orderData';
import { SearchIcon, MoreHorizontalIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons';
import { Project } from '../../types';

type OrderStatus = 'All' | 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

const statusStyles: { [key in Order['status']]: string } = {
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
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatus>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const ordersPerPage = 7;

    const projectOrders = useMemo(() => {
        return sampleOrders.filter(order => order.projectName === project.name);
    }, [project.name]);

    const filteredOrders = useMemo(() => {
        return projectOrders
            .filter(order => statusFilter === 'All' || order.status === statusFilter)
            .filter(order =>
                order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [projectOrders, searchTerm, statusFilter]);

    const paginatedOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * ordersPerPage;
        return filteredOrders.slice(startIndex, startIndex + ordersPerPage);
    }, [filteredOrders, currentPage, ordersPerPage]);

    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

    return (
        <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
            <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800">
                <div className="relative w-full md:max-w-xs">
                    <input
                        type="text"
                        placeholder="Search by Order ID or Name..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        aria-label="Search project orders"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                    {(['All', 'Pending', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map(status => (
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
                            <th scope="col" className="px-6 py-3">Order ID</th>
                            <th scope="col" className="px-6 py-3">Customer</th>
                            <th scope="col" className="px-6 py-3">Date</th>
                            <th scope="col" className="px-6 py-3">Total</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedOrders.map(order => (
                            <tr key={order.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                <td className="px-6 py-4 font-mono text-gray-600 dark:text-gray-400">{order.id}</td>
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{order.customerName}</td>
                                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{order.date}</td>
                                <td className="px-6 py-4 font-medium">{formatCurrency(order.total)}</td>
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
            </div>
            {filteredOrders.length === 0 && (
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
    );
};

export default ProjectOrders;