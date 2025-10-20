import React, { useState, useMemo } from 'react';
import { Project } from '../../types';
import { Invoice, LineItem } from '../../data/invoiceData';
import Button from '../Button';
import { Trash2Icon, PlusIcon } from '../icons';

interface InvoiceBuilderProps {
  project: Project;
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

const today = new Date().toISOString().split('T')[0];

const InvoiceBuilder: React.FC<InvoiceBuilderProps> = ({ project, onSave, onCancel }) => {
    const [invoiceData, setInvoiceData] = useState<Omit<Invoice, 'id'>>({
        invoiceNumber: `INV-${Date.now().toString().slice(-4)}`,
        issueDate: today,
        dueDate: '',
        clientName: project.client,
        status: 'Draft',
        lineItems: [{ id: `li-${Date.now()}`, description: '', quantity: 1, price: 0 }],
        taxRate: 8,
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setInvoiceData(prev => ({ ...prev, [name]: value }));
    };

    const handleLineItemChange = (id: string, field: keyof Omit<LineItem, 'id'>, value: string | number) => {
        setInvoiceData(prev => ({
            ...prev,
            lineItems: prev.lineItems.map(item =>
                item.id === id ? { ...item, [field]: value } : item
            ),
        }));
    };

    const addLineItem = () => {
        setInvoiceData(prev => ({
            ...prev,
            lineItems: [...prev.lineItems, { id: `li-${Date.now()}`, description: '', quantity: 1, price: 0 }],
        }));
    };

    const removeLineItem = (id: string) => {
        setInvoiceData(prev => ({
            ...prev,
            lineItems: prev.lineItems.filter(item => item.id !== id),
        }));
    };

    const { subtotal, taxAmount, total } = useMemo(() => {
        const subtotal = invoiceData.lineItems.reduce((acc, item) => acc + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0);
        const taxAmount = subtotal * ((Number(invoiceData.taxRate) || 0) / 100);
        const total = subtotal + taxAmount;
        return { subtotal, taxAmount, total };
    }, [invoiceData.lineItems, invoiceData.taxRate]);
    
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const handleSave = () => {
        const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            ...invoiceData,
        };
        onSave(newInvoice);
    };

    return (
        <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 md:p-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Create Invoice</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">For project: {project.name}</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>Save Invoice</Button>
                </div>
            </header>

            <div className="space-y-8">
                {/* Invoice Meta */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 border dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
                    <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Invoice Number</label>
                        <input type="text" name="invoiceNumber" value={invoiceData.invoiceNumber} onChange={handleInputChange} className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500"/>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Issue Date</label>
                        <input type="date" name="issueDate" value={invoiceData.issueDate} onChange={handleInputChange} className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500"/>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Due Date</label>
                        <input type="date" name="dueDate" value={invoiceData.dueDate} onChange={handleInputChange} className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500"/>
                    </div>
                </div>

                {/* Bill To */}
                <div className="border-t dark:border-gray-700 pt-6">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">Bill To:</h3>
                    <p className="text-lg font-bold mt-1">{invoiceData.clientName}</p>
                    {/* Add more client details if available */}
                </div>

                {/* Line Items */}
                <div className="overflow-x-auto -mx-4">
                    <table className="w-full min-w-[600px]">
                        <thead className="text-left text-sm text-gray-500 dark:text-gray-400">
                            <tr>
                                <th className="p-2 font-medium">Description</th>
                                <th className="p-2 font-medium w-24">Qty</th>
                                <th className="p-2 font-medium w-32">Price</th>
                                <th className="p-2 font-medium w-32 text-right">Total</th>
                                <th className="p-2 w-12"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceData.lineItems.map(item => (
                                <tr key={item.id} className="border-b dark:border-gray-800">
                                    <td className="p-2"><input type="text" placeholder="Item description" value={item.description} onChange={e => handleLineItemChange(item.id, 'description', e.target.value)} className="w-full p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/></td>
                                    <td className="p-2"><input type="number" value={item.quantity} onChange={e => handleLineItemChange(item.id, 'quantity', Number(e.target.value))} className="w-full p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/></td>
                                    <td className="p-2"><input type="number" value={item.price} onChange={e => handleLineItemChange(item.id, 'price', Number(e.target.value))} className="w-full p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/></td>
                                    <td className="p-2 text-right font-medium text-gray-800 dark:text-gray-200">{formatCurrency((item.quantity || 0) * (item.price || 0))}</td>
                                    <td className="p-2 text-center"><button onClick={() => removeLineItem(item.id)} className="text-gray-400 hover:text-red-500"><Trash2Icon className="w-4 h-4"/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <Button variant="secondary" onClick={addLineItem} className="text-sm"><PlusIcon className="w-4 h-4 mr-1"/> Add Line Item</Button>

                {/* Summary */}
                <div className="flex justify-end">
                    <div className="w-full max-w-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-300">Subtotal</span>
                            <span className="font-medium">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-300">Tax (%)</span>
                            <input type="number" name="taxRate" value={invoiceData.taxRate} onChange={handleInputChange} className="w-20 p-1 text-right bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/>
                        </div>
                        <div className="flex justify-between items-center text-xl font-bold border-t dark:border-gray-700 pt-3 mt-2">
                            <span>Total</span>
                            <span>{formatCurrency(total)}</span>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                <div>
                     <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Notes / Payment Terms</label>
                     <textarea rows={3} placeholder="Thank you for your business." className="w-full mt-1 p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/>
                </div>
            </div>
        </div>
    );
};

export default InvoiceBuilder;