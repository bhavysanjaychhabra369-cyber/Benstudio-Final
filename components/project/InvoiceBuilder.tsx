import React, { useState, useMemo, useEffect } from 'react';
import { Project, Product, ProjectProduct, Invoice, LineItem } from '../../types';
import Button from '../Button';
import { Trash2Icon, PlusIcon, SearchIcon } from '../icons';
import { useProducts } from '../../hooks/useProducts';
import { supabase } from '../../lib/supabaseClient';


interface InvoiceBuilderProps {
  project: Project;
  onSave: () => void;
  onCancel: () => void;
}

const today = new Date().toISOString().split('T')[0];

const TabButton: React.FC<{ name: string; active: boolean; onClick: () => void }> = ({ name, active, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none -mb-px ${
            active
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
        }`}
    >
        {name}
    </button>
);


const InvoiceBuilder: React.FC<InvoiceBuilderProps> = ({ project, onSave, onCancel }) => {
    const [invoiceData, setInvoiceData] = useState<Omit<Invoice, 'id'>>({
        invoice_number: `INV-${Date.now().toString().slice(-4)}`,
        issue_date: today,
        due_date: '',
        clientName: project.client,
        status: 'Draft',
        lineItems: [{ id: `li-${Date.now()}`, description: 'Initial Consultation', quantity: 1, price: 500 }],
        tax_rate: 8,
        project_id: project.id,
    });
    
    type Tab = 'custom' | 'selected' | 'catalogue';
    const [activeTab, setActiveTab] = useState<Tab>('selected');
    const [customItem, setCustomItem] = useState({ description: '', quantity: 1, price: 0 });
    const [catalogueSearch, setCatalogueSearch] = useState('');

    const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
    const [isProductsLoading, setIsProductsLoading] = useState(true);
    const { products: allProducts, loading: catalogueLoading } = useProducts();
    
    useEffect(() => {
        const fetchSelectedProducts = async () => {
            setIsProductsLoading(true);
            const { data, error } = await supabase
                .from('project_products')
                .select('product_data')
                .eq('project_id', project.id);
            
            if (error) {
                console.error("Error fetching project products:", error);
            } else {
                setSelectedProducts(data.map((item: any) => item.product_data));
            }
            setIsProductsLoading(false);
        };
        fetchSelectedProducts();
    }, [project.id]);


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
    
    const removeLineItem = (id: string) => {
        setInvoiceData(prev => ({
            ...prev,
            lineItems: prev.lineItems.filter(item => item.id !== id),
        }));
    };
    
    const parsePrice = (price: string): number => {
        return parseFloat(price.replace(/[^0-9.-]+/g,""));
    }
    
    const addProductAsLineItem = (product: Product) => {
        const newLineItem: LineItem = {
            id: `li-${product.id}-${Date.now()}`,
            description: product.name,
            quantity: 1,
            price: parsePrice(product.price),
        };
        setInvoiceData(prev => ({
            ...prev,
            lineItems: [...prev.lineItems, newLineItem]
        }));
    };
    
    const handleAddCustomItem = () => {
        if (!customItem.description || customItem.price <= 0) return;
        const newItem: LineItem = {
            id: `li-custom-${Date.now()}`,
            ...customItem
        };
        setInvoiceData(prev => ({ ...prev, lineItems: [...prev.lineItems, newItem] }));
        setCustomItem({ description: '', quantity: 1, price: 0 }); // Reset form
    };

    const filteredCatalogue = useMemo(() => {
        if (!catalogueSearch) return allProducts;
        return allProducts.filter(p => p.name.toLowerCase().includes(catalogueSearch.toLowerCase()));
    }, [catalogueSearch, allProducts]);

    const { subtotal, taxAmount, total } = useMemo(() => {
        const subtotal = invoiceData.lineItems.reduce((acc, item) => acc + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0);
        const taxAmount = subtotal * ((Number(invoiceData.tax_rate) || 0) / 100);
        const total = subtotal + taxAmount;
        return { subtotal, taxAmount, total };
    }, [invoiceData.lineItems, invoiceData.tax_rate]);
    
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const handleSave = async () => {
        // 1. Prepare line items for saving by removing temporary client-side 'id'
        const lineItemsToSave = invoiceData.lineItems.map(({ id, ...rest }) => rest);

        // 2. Prepare the main invoice record for insertion
        const { clientName, lineItems, ...invoiceRecordBase } = invoiceData;
        const invoiceToSave = {
            ...invoiceRecordBase,
            line_items: lineItemsToSave, // Use snake_case for the DB column
        };

        const { error } = await supabase
            .from('invoices')
            .insert(invoiceToSave);

        if (error) {
            alert(`Failed to save invoice: ${error.message}. Please ensure your 'invoices' table has a 'line_items' column of type JSONB.`);
            return;
        }
        
        onSave();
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
                        <input type="text" name="invoice_number" value={invoiceData.invoice_number} onChange={handleInputChange} className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500"/>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Issue Date</label>
                        <input type="date" name="issue_date" value={invoiceData.issue_date} onChange={handleInputChange} className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500"/>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Due Date</label>
                        <input type="date" name="due_date" value={invoiceData.due_date} onChange={handleInputChange} className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500"/>
                    </div>
                </div>

                {/* Bill To */}
                <div className="border-t dark:border-gray-700 pt-6">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">Bill To:</h3>
                    <p className="text-lg font-bold mt-1">{project.client}</p>
                </div>

                {/* Item Adder */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold">Add Items to Invoice</h3>
                    </div>
                    <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
                        <TabButton name="From Project" active={activeTab === 'selected'} onClick={() => setActiveTab('selected')} />
                        <TabButton name="From Catalogue" active={activeTab === 'catalogue'} onClick={() => setActiveTab('catalogue')} />
                        <TabButton name="Custom Item" active={activeTab === 'custom'} onClick={() => setActiveTab('custom')} />
                    </div>
                    <div className="p-4">
                        {activeTab === 'custom' && (
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                                <div className="md:col-span-6"><label className="text-xs">Description</label><input type="text" placeholder="Service or Item" value={customItem.description} onChange={e => setCustomItem(p=>({...p, description: e.target.value}))} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/></div>
                                <div className="md:col-span-2"><label className="text-xs">Qty</label><input type="number" value={customItem.quantity} onChange={e => setCustomItem(p=>({...p, quantity: parseInt(e.target.value)}))} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/></div>
                                <div className="md:col-span-2"><label className="text-xs">Price</label><input type="number" placeholder="0.00" value={customItem.price || ''} onChange={e => setCustomItem(p=>({...p, price: parseFloat(e.target.value)}))} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/></div>
                                <div className="md:col-span-2"><Button variant="primary" onClick={handleAddCustomItem} className="w-full py-2"><PlusIcon className="w-4 h-4 mr-1"/>Add</Button></div>
                            </div>
                        )}
                        {activeTab === 'selected' && (
                            <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                                {isProductsLoading ? <p className="text-sm text-center text-gray-500 py-4">Loading project products...</p> : selectedProducts.length > 0 ? selectedProducts.map(p => (
                                    <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                                        <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded object-cover"/>
                                        <p className="flex-grow text-sm font-medium">{p.name}</p>
                                        <p className="text-sm text-gray-500">{p.price}</p>
                                        <Button variant="secondary" onClick={() => addProductAsLineItem(p)} className="py-1 px-3 text-xs">Add</Button>
                                    </div>
                                )) : <p className="text-sm text-center text-gray-500 py-4">No products selected for this project.</p>}
                            </div>
                        )}
                        {activeTab === 'catalogue' && (
                             <div>
                                <div className="relative mb-3">
                                    <input type="text" placeholder="Search catalogue..." value={catalogueSearch} onChange={e => setCatalogueSearch(e.target.value)} className="w-full pl-9 p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                                    <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                </div>
                                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                                    {catalogueLoading ? <p>Loading...</p> : filteredCatalogue.map(p => (
                                         <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                                            <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded object-cover"/>
                                            <p className="flex-grow text-sm font-medium">{p.name}</p>
                                            <p className="text-sm text-gray-500">{p.price}</p>
                                            <Button variant="secondary" onClick={() => addProductAsLineItem(p)} className="py-1 px-3 text-xs">Add</Button>
                                        </div>
                                    ))}
                                </div>
                             </div>
                        )}
                    </div>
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
                                    <td className="p-2"><input type="text" value={item.description} onChange={e => handleLineItemChange(item.id, 'description', e.target.value)} className="w-full p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/></td>
                                    <td className="p-2"><input type="number" value={item.quantity} onChange={e => handleLineItemChange(item.id, 'quantity', Number(e.target.value))} className="w-full p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/></td>
                                    <td className="p-2"><input type="number" value={item.price} onChange={e => handleLineItemChange(item.id, 'price', Number(e.target.value))} className="w-full p-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/></td>
                                    <td className="p-2 text-right font-medium text-gray-800 dark:text-gray-200">{formatCurrency((item.quantity || 0) * (item.price || 0))}</td>
                                    <td className="p-2 text-center"><button onClick={() => removeLineItem(item.id)} className="text-gray-400 hover:text-red-500"><Trash2Icon className="w-4 h-4"/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Summary */}
                <div className="flex justify-end">
                    <div className="w-full max-w-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-300">Subtotal</span>
                            <span className="font-medium">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-300">Tax (%)</span>
                            <input type="number" name="tax_rate" value={invoiceData.tax_rate} onChange={handleInputChange} className="w-20 p-1 text-right bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"/>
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