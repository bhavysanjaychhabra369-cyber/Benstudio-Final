import React from 'react';
import { Order } from '../../types';
import { ArrowLeftIcon, PackageIcon, ClockIcon, TruckIcon, CheckCircleIcon } from '../icons';
import Button from '../Button';

interface OrderStatusTrackerProps {
    order: Order;
    onBack: () => void;
}

const formatCurrency = (amount: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
const formatDate = (dateString: string) => new Date(`${dateString}T00:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const StatusStepper: React.FC<{ currentStatus: Order['status'] }> = ({ currentStatus }) => {
    const statuses: Order['status'][] = ['Pending', 'Shipped', 'Delivered'];
    const statusIcons = {
        'Pending': <PackageIcon className="w-5 h-5" />,
        'Processing': <ClockIcon className="w-5 h-5" />,
        'Shipped': <TruckIcon className="w-5 h-5" />,
        'Delivered': <CheckCircleIcon className="w-5 h-5" />
    };
    const stepLabels = {
        'Pending': 'Order Placed',
        'Processing': 'Processing', // Added a visual "Processing" step
        'Shipped': 'Shipped',
        'Delivered': 'Delivered'
    };
    
    // Determine the current step index
    let currentIndex = 0;
    if (currentStatus === 'Shipped') currentIndex = 2;
    if (currentStatus === 'Delivered') currentIndex = 3;
    if (currentStatus === 'Pending') currentIndex = 1;

    const steps = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];

    return (
        <nav aria-label="Order progress">
            <ol role="list" className="flex items-center">
                {steps.map((stepName, stepIdx) => (
                    <li key={stepName} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className={`h-0.5 w-full ${stepIdx < currentIndex ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
                        </div>
                        <div className={`relative flex h-8 w-8 items-center justify-center rounded-full ${stepIdx < currentIndex + 1 ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}>
                           {stepIdx < currentIndex ? <CheckCircleIcon className="h-5 w-5 text-white" /> : 
                           stepIdx === 0 ? statusIcons['Pending'] : 
                           stepIdx === 1 ? statusIcons['Processing'] : 
                           stepIdx === 2 ? statusIcons['Shipped'] : 
                           statusIcons['Delivered']
                           }
                        </div>
                        <p className={`mt-3 text-sm font-medium ${stepIdx < currentIndex + 1 ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>{stepName}</p>
                    </li>
                ))}
            </ol>
        </nav>
    );
};

const OrderStatusTracker: React.FC<OrderStatusTrackerProps> = ({ order, onBack }) => {

    // Mock activity based on status
    const getActivityLog = (status: Order['status'], date: string) => {
        const logs = [{ time: `${date} at 11:34 AM`, text: 'Order was placed.' }];
        if (status === 'Pending' || status === 'Shipped' || status === 'Delivered') {
            logs.unshift({ time: `${date} at 11:45 AM`, text: 'Payment confirmed and order is now processing.' });
        }
        if (status === 'Shipped' || status === 'Delivered') {
            logs.unshift({ time: `Yesterday at 4:12 PM`, text: 'Order has been dispatched from the warehouse.' });
        }
        if (status === 'Delivered') {
            logs.unshift({ time: `Today at 9:05 AM`, text: 'Out for delivery.' });
            logs.unshift({ time: `Today at 1:22 PM`, text: 'Your order has been delivered.' });
        }
        return logs;
    }

    const activityLog = getActivityLog(order.status, order.order_date);

    return (
        <div>
            <header className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-2">
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to All Orders
                    </button>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order Status</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400 font-mono">
                        {order.order_ref} &bull; Placed on {formatDate(order.order_date)} &bull; {formatCurrency(order.total)}
                    </p>
                </div>
            </header>

            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-8 mb-6">
                <StatusStepper currentStatus={order.status} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {(order.status === 'Shipped' || order.status === 'Delivered') && order.tracking_number && (
                        <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                            <h3 className="text-lg font-semibold mb-4">Tracking Details</h3>
                            <div className="flex flex-col md:flex-row gap-6">
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Courier</p>
                                    <p className="font-medium">{order.courier}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Tracking Number</p>
                                    <p className="font-mono text-indigo-500 dark:text-indigo-400">{order.tracking_number}</p>
                                </div>
                                <div className="md:ml-auto">
                                    <Button variant="secondary">Track Package</Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="lg:col-span-1 row-start-1 lg:row-start-auto">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                        <h3 className="text-lg font-semibold mb-4">Order Activity</h3>
                        <ul className="space-y-4">
                            {activityLog.map((activity, index) => (
                                <li key={index} className="relative pl-6">
                                    <div className={`absolute left-0 top-1 w-2 h-2 rounded-full ${index === 0 ? 'bg-indigo-500 ring-4 ring-indigo-500/20' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
                                    {index < activityLog.length - 1 && <div className="absolute left-[3.5px] top-3 h-full w-px bg-gray-200 dark:bg-gray-700"></div>}
                                    <p className={`font-medium text-sm ${index === 0 ? 'text-gray-800 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300'}`}>{activity.text}</p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500">{activity.time}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderStatusTracker;