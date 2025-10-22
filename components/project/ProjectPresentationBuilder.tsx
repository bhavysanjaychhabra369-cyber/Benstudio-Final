import React, { useState, useEffect, useMemo } from 'react';
import { Project, MoodboardItem, ProjectProduct, ProjectLook, Invoice, PresentationConfig } from '../../types';
import { supabase } from '../../lib/supabaseClient';
import Button from '../Button';
import { CheckIcon, FileTextIcon, ImageIcon, PackageIcon, SparklesIcon, CreditCardIcon } from '../icons';
import LogoIcon from '../icons/LogoIcon';

// --- HELPER COMPONENTS ---

const Checkbox: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ label, checked, onChange }) => (
    <label className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</span>
    </label>
);

const ThemeSelector: React.FC<{ theme: string; onSelect: (theme: string) => void; }> = ({ theme, onSelect }) => {
    const themes = [
        { id: 'linen', name: 'Linen', bg: 'bg-[#F8F5F2]' },
        { id: 'midnight', name: 'Midnight', bg: 'bg-[#121212]' },
        { id: 'studio', name: 'Studio', bg: 'bg-white' },
    ];
    return (
        <div className="space-y-2">
            {themes.map(t => (
                <button key={t.id} onClick={() => onSelect(t.id)} className={`w-full p-2 rounded-lg border-2 flex items-center gap-3 text-left transition-colors ${theme === t.id ? 'border-indigo-500' : 'border-gray-300 dark:border-gray-700'}`}>
                    <div className={`w-8 h-8 rounded ${t.bg} border border-gray-200 dark:border-gray-700`}></div>
                    <span className="font-semibold">{t.name}</span>
                    {theme === t.id && <CheckIcon className="w-5 h-5 ml-auto text-indigo-500" />}
                </button>
            ))}
        </div>
    );
};


// --- SLIDE COMPONENTS ---

type SlideTheme = 'linen' | 'midnight' | 'studio';
interface SlideProps { 
    children: React.ReactNode; 
    theme: SlideTheme; 
    isPreview?: boolean; 
    className?: string; 
    [key: string]: any;
}

const Slide: React.FC<SlideProps> = ({ children, theme, isPreview = false, className = '', ...props }) => {
    const themeClasses: Record<SlideTheme, string> = {
        linen: 'bg-[#F8F5F2] text-[#333]',
        midnight: 'bg-[#121212] text-white',
        studio: 'bg-white text-black',
    };
    return (
        <div
            className={`presentation-slide aspect-[16/9] w-full flex flex-col p-8 md:p-12 font-sans overflow-hidden transition-colors duration-300 ${themeClasses[theme]} ${isPreview ? 'rounded-lg shadow-lg border border-gray-200 dark:border-gray-800' : ''} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

const CoverSlide: React.FC<{ project: Project; theme: SlideTheme; isPreview?: boolean; }> = ({ project, theme, isPreview }) => (
    <Slide theme={theme} isPreview={isPreview}>
        <div className="flex-grow flex flex-col justify-center">
            <h1 className="text-6xl font-bold">{project.name}</h1>
            <p className="mt-4 text-2xl text-gray-500 dark:text-gray-400">{project.client}</p>
        </div>
        <div className="flex-shrink-0 flex justify-between items-center">
            <LogoIcon />
            <span className="text-sm">{new Date().toLocaleDateString()}</span>
        </div>
    </Slide>
);

const InfoSlide: React.FC<{ project: Project; theme: SlideTheme; isPreview?: boolean; }> = ({ project, theme, isPreview }) => (
    <Slide theme={theme} isPreview={isPreview}>
        <h2 className="text-4xl font-bold mb-8 border-b pb-2">Project Overview</h2>
        <div className="grid grid-cols-2 gap-8 text-lg">
            <div>
                <h3 className="font-semibold mb-2 text-indigo-500 dark:text-indigo-400">Description</h3>
                <p className="text-base leading-relaxed">{project.description}</p>
            </div>
            <div>
                <h3 className="font-semibold mb-2 text-indigo-500 dark:text-indigo-400">Goals</h3>
                <p className="text-base leading-relaxed">{project.goals}</p>
            </div>
        </div>
    </Slide>
);

const MoodboardSlide: React.FC<{ items: MoodboardItem[], theme: SlideTheme; isPreview?: boolean; }> = ({ items, theme, isPreview }) => (
    <Slide theme={theme} isPreview={isPreview}>
         <h2 className="text-4xl font-bold mb-8 border-b pb-2">Moodboard</h2>
         <div className="grid grid-cols-4 grid-rows-2 gap-4 flex-grow">
            {items.slice(0, 5).map((item, i) => (
                <div key={item.id} className={`rounded-lg overflow-hidden ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
                    {item.type === 'image' && <img src={item.content.src} className="w-full h-full object-cover" />}
                </div>
            ))}
         </div>
    </Slide>
);

const ProductSlide: React.FC<{ products: ProjectProduct[], theme: SlideTheme; isPreview?: boolean; }> = ({ products, theme, isPreview }) => (
    <Slide theme={theme} isPreview={isPreview}>
         <h2 className="text-4xl font-bold mb-8 border-b pb-2">Product Selection</h2>
         <div className="grid grid-cols-4 gap-6 flex-grow">
            {products.slice(0, 8).map(p => (
                <div key={p.id} className="text-center">
                    <div className="aspect-square bg-white dark:bg-gray-800 rounded-lg flex items-center justify-center p-2">
                        <img src={p.product_data.imageUrl} alt={p.product_data.name} className="max-w-full max-h-full object-contain" />
                    </div>
                    <p className="mt-2 text-xs font-medium truncate">{p.product_data.name}</p>
                </div>
            ))}
         </div>
    </Slide>
);

const LooksSlide: React.FC<{ looks: ProjectLook[], theme: SlideTheme; isPreview?: boolean; }> = ({ looks, theme, isPreview }) => (
     <Slide theme={theme} isPreview={isPreview}>
        <h2 className="text-4xl font-bold mb-8 border-b pb-2">AI-Generated Looks</h2>
        <div className="grid grid-cols-2 gap-6 flex-grow">
            {looks.slice(0, 2).map(look => (
                <div key={look.id} className="rounded-lg overflow-hidden">
                    <img src={look.image_url} className="w-full h-full object-cover" />
                </div>
            ))}
        </div>
    </Slide>
);

const statusStyles: { [key in Invoice['status']]: string } = {
    Paid: 'bg-green-500/10 text-green-600 dark:text-green-400',
    Sent: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    Draft: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
    Overdue: 'bg-red-500/10 text-red-600 dark:text-red-400',
};
const InvoiceStatusBadge: React.FC<{ status: Invoice['status'] }> = ({ status }) => (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]}`}>{status}</span>
);
const calculateInvoiceTotal = (invoice: Invoice): number => {
    const subtotal = invoice.lineItems.reduce((acc, item) => acc + item.quantity * item.price, 0);
    const taxAmount = subtotal * (invoice.tax_rate / 100);
    return subtotal + taxAmount;
};
const formatCurrency = (amount: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

const InvoiceSlide: React.FC<{ invoices: Invoice[], theme: SlideTheme, isPreview?: boolean }> = ({ invoices, theme, isPreview }) => (
    <Slide theme={theme} isPreview={isPreview}>
        <h2 className="text-4xl font-bold mb-8 border-b pb-2">Invoice Summary</h2>
        <div className="flex-grow flex flex-col justify-center">
            <table className="w-full text-left text-base">
                <thead>
                    <tr className="border-b">
                        <th className="pb-3 font-semibold">Invoice #</th>
                        <th className="pb-3 font-semibold">Due Date</th>
                        <th className="pb-3 font-semibold text-right">Total</th>
                        <th className="pb-3 font-semibold text-center">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.slice(0, 4).map(inv => (
                        <tr key={inv.id} className="border-b">
                            <td className="py-4 font-mono text-indigo-500 dark:text-indigo-400">{inv.invoice_number}</td>
                            <td className="py-4">{inv.due_date}</td>
                            <td className="py-4 font-semibold text-right">{formatCurrency(calculateInvoiceTotal(inv))}</td>
                            <td className="py-4 text-center"><InvoiceStatusBadge status={inv.status} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </Slide>
);

const ThankYouSlide: React.FC<{ theme: SlideTheme; isPreview?: boolean; }> = ({ theme, isPreview }) => (
    <Slide theme={theme} isPreview={isPreview} className="items-center justify-center text-center">
        <h2 className="text-5xl font-bold">Thank You</h2>
        <p className="mt-4 text-xl">bentstudio.com</p>
    </Slide>
);

// --- MAIN BUILDER COMPONENT ---

const ProjectPresentationBuilder: React.FC<{ project: Project }> = ({ project }) => {
    const [sections, setSections] = useState({ info: true, moodboard: true, products: true, looks: true, invoices: true });
    const [theme, setTheme] = useState<SlideTheme>('linen');
    const [isSaving, setIsSaving] = useState(false);
    
    const [projectData, setProjectData] = useState<{ moodboardItems: MoodboardItem[], products: ProjectProduct[], looks: ProjectLook[], invoices: Invoice[] }>({ moodboardItems: [], products: [], looks: [], invoices: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch saved config first, if it exists
                const { data: presentationConfigData } = await supabase
                    .from('project_presentations')
                    .select('config')
                    .eq('project_id', project.id)
                    .single();
                
                if (presentationConfigData?.config) {
                    const savedConfig = presentationConfigData.config as PresentationConfig;
                    // Ensure saved config keys don't overwrite with old/missing keys
                    setSections(currentSections => ({ ...currentSections, ...savedConfig.sections }));
                    setTheme(savedConfig.theme);
                }

                // Fetch all assets for the presentation
                const { data: moodboardData } = await supabase.from('moodboards').select('id').eq('project_id', project.id).limit(1).single();
                
                const dataPromises = [
                    moodboardData ? supabase.from('moodboard_items').select('*').eq('moodboard_id', moodboardData.id).eq('type', 'image') : Promise.resolve({ data: [] }),
                    supabase.from('project_products').select('*').eq('project_id', project.id),
                    supabase.from('project_looks').select('*').eq('project_id', project.id),
                    supabase.from('invoices').select('*').eq('project_id', project.id),
                ];

                const [moodboardItemsRes, productsRes, looksRes, invoicesRes] = await Promise.all(dataPromises);
                
                const formattedInvoices = (invoicesRes.data || []).map((inv: any) => ({
                    ...inv,
                    lineItems: inv.line_items || [],
                }));

                setProjectData({
                    moodboardItems: moodboardItemsRes.data || [],
                    products: productsRes.data || [],
                    looks: looksRes.data || [],
                    invoices: formattedInvoices,
                });
            } catch (error) {
                console.error("Error fetching presentation data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [project.id]);

    const handleToggleSection = (section: keyof typeof sections) => {
        setSections(prev => ({...prev, [section]: !prev[section]}));
    };
    
    const handleSave = async () => {
        setIsSaving(true);
        const config: PresentationConfig = { sections, theme };
        const { error } = await supabase
            .from('project_presentations')
            .upsert({ project_id: project.id, config }, { onConflict: 'project_id' });
        
        if (error) {
            console.error("Failed to save presentation config", error);
            alert(`Save failed: ${error.message}. Ensure the 'project_presentations' table exists and RLS is configured.`);
        } else {
            // Can add a success toast/message here
        }
        setIsSaving(false);
    };

    const handleExport = () => {
        window.print();
    };
    
    const activeSlides = useMemo(() => {
        const slides = [];
        if (sections.info) slides.push('info');
        if (sections.moodboard && projectData.moodboardItems.length > 0) slides.push('moodboard');
        if (sections.products && projectData.products.length > 0) slides.push('products');
        if (sections.looks && projectData.looks.length > 0) slides.push('looks');
        if (sections.invoices && projectData.invoices.length > 0) slides.push('invoices');
        return slides;
    }, [sections, projectData]);

    return (
        <div className="grid grid-cols-12 gap-8">
            {/* Controls */}
            <div className="col-span-12 lg:col-span-3">
                <div className="sticky top-24 space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold mb-3">Included Sections</h3>
                         <div className="space-y-2">
                            <Checkbox label="Project Information" checked={sections.info} onChange={() => handleToggleSection('info')} />
                            <Checkbox label="Moodboard" checked={sections.moodboard} onChange={() => handleToggleSection('moodboard')} />
                            <Checkbox label="Product Selections" checked={sections.products} onChange={() => handleToggleSection('products')} />
                            <Checkbox label="AI-Generated Looks" checked={sections.looks} onChange={() => handleToggleSection('looks')} />
                            <Checkbox label="Invoices" checked={sections.invoices} onChange={() => handleToggleSection('invoices')} />
                         </div>
                    </div>
                     <div>
                        <h3 className="text-lg font-semibold mb-3">Theme</h3>
                        <ThemeSelector theme={theme} onSelect={(t) => setTheme(t as SlideTheme)} />
                    </div>
                    <div className="space-y-2">
                        <Button variant="secondary" onClick={handleSave} disabled={isSaving} className="w-full !py-3">{isSaving ? 'Saving...' : 'Save Presentation'}</Button>
                        <Button variant="primary" onClick={handleExport} className="w-full !py-3">Export as PDF</Button>
                    </div>
                </div>
            </div>

            {/* Preview */}
            <div className="col-span-12 lg:col-span-9">
                <div className="space-y-6 printable-presentation">
                    <CoverSlide project={project} theme={theme} isPreview />
                    {loading ? <p>Loading data...</p> : 
                        activeSlides.map(slide => {
                            switch(slide) {
                                case 'info': return <InfoSlide key="info" project={project} theme={theme} isPreview />;
                                case 'moodboard': return <MoodboardSlide key="moodboard" items={projectData.moodboardItems} theme={theme} isPreview />;
                                case 'products': return <ProductSlide key="products" products={projectData.products} theme={theme} isPreview />;
                                case 'looks': return <LooksSlide key="looks" looks={projectData.looks} theme={theme} isPreview />;
                                case 'invoices': return <InvoiceSlide key="invoices" invoices={projectData.invoices} theme={theme} isPreview />;
                                default: return null;
                            }
                        })
                    }
                    <ThankYouSlide theme={theme} isPreview />
                </div>
            </div>
        </div>
    );
};

export default ProjectPresentationBuilder;