import React, { useState, useMemo } from 'react';
import { Project } from '../../types';
import { Invoice, sampleInvoices } from '../../data/invoiceData';
import Button from '../Button';
import { PlusIcon, MoreHorizontalIcon } from '../icons';
import InvoiceBuilder from './InvoiceBuilder';

interface ProjectInvoicesProps {
    project: Project;
}

const statusStyles: { [key in Invoice['status']]: string } = {
    Paid: 'bg-green-500/10 text-green-600 dark:text-green-400 ring-green-500/20',
    Sent: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20',
    Draft: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 ring-gray-500/20',
    Overdue: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20',
};

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const calculateInvoiceTotal = (invoice: Invoice): number => {
    const subtotal = invoice.lineItems.reduce((acc, item) => acc + item.quantity * item.price, 0);
    const taxAmount = subtotal * (invoice.taxRate / 100);
    return subtotal + taxAmount;
};

const InvoiceStatusBadge: React.FC<{ status: Invoice['status'] }> = ({ status }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]} ring-1 ring-inset ring-current`}>
        {status}
    </span>
);

const ProjectInvoices: React.FC<ProjectInvoicesProps> = ({ project }) => {
    const [invoices, setInvoices] = useState<Invoice[]>(sampleInvoices);
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);

    const handleSaveInvoice = (newInvoice: Invoice) => {
        setInvoices(prev => [...prev, newInvoice]);
        setIsBuilderOpen(false);
    };

    if (isBuilderOpen) {
        return <InvoiceBuilder project={project} onSave={handleSaveInvoice} onCancel={() => setIsBuilderOpen(false)} />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">Manage all invoices for {project.name}.</p>
                </div>
                <Button variant="primary" onClick={() => setIsBuilderOpen(true)}>
                    <PlusIcon className="w-4 h-4 mr-2" />
                    Create New Invoice
                </Button>
            </div>

            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                            <tr>
                                <th scope="col" className="px-6 py-3">Invoice #</th>
                                <th scope="col" className="px-6 py-3">Due Date</th>
                                <th scope="col" className="px-6 py-3">Total</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.map(invoice => (
                                <tr key={invoice.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4 font-mono font-medium text-indigo-600 dark:text-indigo-400">{invoice.invoiceNumber}</td>
                                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{invoice.dueDate}</td>
                                    <td className="px-6 py-4 font-medium">{formatCurrency(calculateInvoiceTotal(invoice))}</td>
                                    <td className="px-6 py-4"><InvoiceStatusBadge status={invoice.status} /></td>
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
                {invoices.length === 0 && (
                    <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                        <p>No invoices created for this project yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectInvoices;