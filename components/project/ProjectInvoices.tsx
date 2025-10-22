import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Project, Invoice, LineItem } from '../../types';
import Button from '../Button';
import { PlusIcon, MoreHorizontalIcon } from '../icons';
import InvoiceBuilder from './InvoiceBuilder';
import { supabase } from '../../lib/supabaseClient';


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
    const taxAmount = subtotal * (invoice.tax_rate / 100);
    return subtotal + taxAmount;
};

const InvoiceStatusBadge: React.FC<{ status: Invoice['status'] }> = ({ status }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]} ring-1 ring-inset ring-current`}>
        {status}
    </span>
);

const ProjectInvoices: React.FC<ProjectInvoicesProps> = ({ project }) => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch invoices for the project, which now include line_items
            const { data, error: dbError } = await supabase
                .from('invoices')
                .select('*')
                .eq('project_id', project.id)
                .order('issue_date', { ascending: false });

            if (dbError) throw dbError;

            // Map snake_case line_items from DB to camelCase lineItems for frontend type
            const invoicesWithLineItems = (data || []).map((invoice: any) => ({
                ...invoice,
                lineItems: invoice.line_items || [],
            }));

            setInvoices(invoicesWithLineItems);

        } catch (err: any) {
            console.error("Error fetching invoices:", err);
            setError("Failed to load invoices. Ensure your 'invoices' table has a 'line_items' (JSONB) column and RLS policies are set.");
        } finally {
            setLoading(false);
        }
    }, [project.id]);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    const handleInvoiceCreated = () => {
        setIsBuilderOpen(false);
        fetchInvoices(); // Refetch the list after a new invoice is saved
    };

    if (isBuilderOpen) {
        return <InvoiceBuilder project={project} onSave={handleInvoiceCreated} onCancel={() => setIsBuilderOpen(false)} />;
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
                            {loading && <tr><td colSpan={5} className="text-center p-8 text-gray-500">Loading...</td></tr>}
                            {error && <tr><td colSpan={5} className="text-center p-8 text-red-500">{error}</td></tr>}
                            {!loading && invoices.map(invoice => (
                                <tr key={invoice.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4 font-mono font-medium text-indigo-600 dark:text-indigo-400">{invoice.invoice_number}</td>
                                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{invoice.due_date}</td>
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
                {!loading && invoices.length === 0 && (
                    <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                        <p>No invoices created for this project yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectInvoices;