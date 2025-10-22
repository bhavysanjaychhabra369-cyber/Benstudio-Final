import React, { useState, useEffect, useRef, useCallback } from 'react';
import GridLayout from 'react-grid-layout';
import { PlusIcon, ImageIcon, SparklesIcon, PaletteIcon, GripVerticalIcon, Trash2Icon, XIcon, StickyNoteIcon, ShoppingBagIcon, ArrowLeftIcon, PencilIcon } from '../icons';
import { GoogleGenAI } from '@google/genai';
// FIX: productData.ts does not export sampleProducts or Product. Product is in types.ts and products are fetched with useProducts hook.
import { Product } from '../../types';
import { useProducts } from '../../hooks/useProducts';
import ProductSelectorModal from './ProductSelectorModal';
import { MoodboardItem } from '../../types';
import { supabase } from '../../lib/supabaseClient';
import Button from '../Button';

// A simple debounce function for saving canvas data
const debounce = (func: (...args: any[]) => void, delay: number) => {
    // FIX: Changed NodeJS.Timeout to ReturnType<typeof setTimeout> for browser compatibility.
    let timeoutId: ReturnType<typeof setTimeout>;
    return (...args: any[]) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};

const DrawingCanvas: React.FC<{
    initialDataUrl?: string;
    onSave: (dataUrl: string) => void;
    brushColor: string;
    brushSize: number;
}> = ({ initialDataUrl, onSave, brushColor, brushSize }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const isDrawing = useRef(false);
    const lastPos = useRef<{ x: number, y: number } | null>(null);

    const debouncedSave = useCallback(debounce((canvas: HTMLCanvasElement) => onSave(canvas.toDataURL()), 1000), [onSave]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                const { width, height } = entry.contentRect;
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = canvas.width;
                tempCanvas.height = canvas.height;
                tempCanvas.getContext('2d')?.drawImage(canvas, 0, 0);
                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(tempCanvas, 0, 0);
            }
        });
        resizeObserver.observe(container);

        if (initialDataUrl) {
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            };
            img.src = initialDataUrl;
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        return () => resizeObserver.disconnect();
    }, [initialDataUrl]);

    const getCoords = (e: MouseEvent | TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const event = 'touches' in e ? e.touches[0] : e;
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        isDrawing.current = true;
        lastPos.current = getCoords(e.nativeEvent);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!ctx || !lastPos.current) return;
        
        const currentPos = getCoords(e.nativeEvent);
        ctx.beginPath();
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(currentPos.x, currentPos.y);
        ctx.stroke();
        lastPos.current = currentPos;
    };

    const stopDrawing = () => {
        isDrawing.current = false;
        lastPos.current = null;
        if (canvasRef.current) debouncedSave(canvasRef.current);
    };

    return (
        <div ref={containerRef} className="w-full h-full" onMouseDown={e => e.stopPropagation()}>
            <canvas ref={canvasRef} className="w-full h-full" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
        </div>
    );
};

const DrawingToolbar: React.FC<{
    color: string;
    setColor: (c: string) => void;
    size: number;
    setSize: (s: number) => void;
}> = ({ color, setColor, size, setSize }) => (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 bg-white dark:bg-gray-800 shadow-lg rounded-full p-2 flex items-center gap-4 border border-gray-200 dark:border-gray-700">
        <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 p-0 border-none rounded-full cursor-pointer bg-transparent" style={{'WebkitAppearance': 'none'}} title="Brush Color" />
        <div className="flex items-center gap-2">
            <input type="range" min="1" max="50" value={size} onChange={e => setSize(Number(e.target.value))} className="w-32 accent-indigo-600" />
            <span className="text-sm font-semibold w-6 text-center">{size}</span>
        </div>
    </div>
);


// Types
type ItemType = 'image' | 'palette' | 'text' | 'product' | 'drawing';

// Props for the main component
interface ProjectMoodboardProps {
    moodboardId: string;
    moodboardName: string;
    onBack: () => void;
}

const ProjectMoodboard: React.FC<ProjectMoodboardProps> = ({ moodboardId, moodboardName, onBack }) => {

    const GridItemWrapper: React.FC<{ children: React.ReactNode, onRemove: () => void, className?: string }> = ({ children, onRemove, className }) => (
        <div className={`group relative w-full h-full bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm transition-all duration-300 hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-lg hover:shadow-indigo-500/10 ${className}`}>
            {children}
            <div className="drag-handle absolute top-2 left-2 p-1.5 cursor-move bg-black/20 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVerticalIcon className="w-4 h-4" />
            </div>
            <button onClick={onRemove} className="absolute top-2 right-2 p-1.5 bg-black/20 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500">
                <Trash2Icon className="w-4 h-4" />
            </button>
        </div>
    );

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);
    const [items, setItems] = useState<MoodboardItem[]>([]);
    const [layout, setLayout] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { products: sampleProducts } = useProducts();
    
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const [brushColor, setBrushColor] = useState('#4f46e5');
    const [brushSize, setBrushSize] = useState(5);

    useEffect(() => {
        const fetchItems = async () => {
            setLoading(true);
            setError(null);
            const { data, error: dbError } = await supabase.from('moodboard_items').select('*').eq('moodboard_id', moodboardId);
            if (dbError) {
                console.error("Error fetching items", dbError);
                setError(`Failed to load moodboard content: ${dbError.message}`);
            } else {
                setItems(data);
                setLayout(data.map(item => item.layout));
            }
            setLoading(false);
        };
        fetchItems();
    }, [moodboardId]);

    const addNewItem = async (type: ItemType, content: any, defaultLayout: { w: number, h: number }) => {
        const newLayout = { i: `item-${Date.now()}`, x: (items.length * defaultLayout.w) % 12, y: Infinity, ...defaultLayout };
        const { data, error } = await supabase.from('moodboard_items')
            .insert({ moodboard_id: moodboardId, type, content, layout: newLayout })
            .select()
            .single();
        if (error) {
            setError(`Failed to add item: ${error.message}`);
        } else {
            setItems(prev => [...prev, data]);
            setLayout(prev => [...prev, data.layout]);
        }
    };
    
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => addNewItem('image', { src: e.target?.result as string }, { w: 4, h: 4 });
            reader.readAsDataURL(file);
        }
    };
    
    const addImageFromAI = (base64: string) => addNewItem('image', { src: `data:image/jpeg;base64,${base64}` }, { w: 4, h: 4 });
    const addPalette = () => addNewItem('palette', { colors: ['#a8a29e', '#78716c', '#44403c', '#292524', '#1c1917'] }, { w: 3, h: 5 });
    const addNote = () => addNewItem('text', { text: 'Type your note here...' }, { w: 3, h: 3 });
    const addProduct = (product: Product) => addNewItem('product', { productId: product.id }, { w: 3, h: 4 });
    const addDrawing = () => addNewItem('drawing', { dataUrl: null }, { w: 4, h: 4 });


    const removeItem = async (id: string) => {
        const originalItems = items;
        setItems(items.filter(item => item.id !== id));
        const { error } = await supabase.from('moodboard_items').delete().eq('id', id);
        if (error) {
            setError(`Failed to remove item: ${error.message}`);
            setItems(originalItems); // Rollback on failure
        }
    };
    
    const updateItemContent = async (id: string, newContent: any) => {
        setItems(items.map(item => item.id === id ? { ...item, content: newContent } : item));
        const { error } = await supabase.from('moodboard_items').update({ content: newContent }).eq('id', id);
        if (error) {
            console.error("Failed to update item content", error);
            setError(`Failed to save changes: ${error.message}`);
        }
    };

    const handleLayoutChange = async (newLayout: any[]) => {
        setLayout(newLayout);
        // This could be debounced in a real app
        for (const layoutItem of newLayout) {
            const item = items.find(i => i.layout.i === layoutItem.i);
            if (item) {
                const { error } = await supabase.from('moodboard_items').update({ layout: layoutItem }).eq('id', item.id);
                if (error) {
                    console.error("Failed to save layout for item", item.id, error);
                    setError(`Failed to save layout: ${error.message}`);
                }
            }
        }
    };

    if (loading) return <div>Loading moodboard...</div>;
    const selectedItem = items.find(it => it.layout.i === selectedItemId);

    return (
        <div className="relative min-h-[600px]">
            {error && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 mt-4 p-3 bg-red-100 dark:bg-red-900/50 border border-red-400 text-red-700 dark:text-red-200 rounded-lg shadow-lg flex items-center gap-4 animate-fade-in">
                    <p>{error}</p>
                    <button onClick={() => setError(null)} className="p-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800"><XIcon className="w-4 h-4" /></button>
                </div>
            )}
            {selectedItem && selectedItem.type === 'drawing' && (
                <DrawingToolbar color={brushColor} setColor={setBrushColor} size={brushSize} setSize={setBrushSize} />
            )}
            <div className="mb-6 flex items-center gap-4">
                <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    <ArrowLeftIcon className="w-4 h-4" /> Back
                </button>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{moodboardName}</h1>
            </div>

             <GridLayout className="layout" layout={layout} cols={12} rowHeight={50} width={1050} onLayoutChange={handleLayoutChange} draggableHandle=".drag-handle">
                {items.map(item => (
                    <div key={item.layout.i} onClick={() => setSelectedItemId(item.layout.i)}>
                        <GridItemWrapper 
                            onRemove={() => removeItem(item.id)}
                            className={`${item.type === 'text' ? 'sticky-note' : ''} ${selectedItemId === item.layout.i ? 'ring-2 ring-indigo-500' : ''}`}
                        >
                            {item.type === 'image' && <img src={item.content.src} alt="moodboard" className="w-full h-full object-cover" />}
                            {item.type === 'palette' && (
                                <div className="flex flex-col h-full">
                                    {item.content.colors.map((color: string, i: number) => (
                                        <div key={i} style={{ backgroundColor: color }} className="color-strip" onMouseDown={e => e.stopPropagation()}>
                                            <input type="color" value={color} onChange={e => {
                                                    const newColors = [...item.content.colors];
                                                    newColors[i] = e.target.value;
                                                    updateItemContent(item.id, { colors: newColors });
                                                }}
                                                className="color-strip-input"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                            {item.type === 'text' && <textarea value={item.content.text} onChange={e => updateItemContent(item.id, {text: e.target.value})} className="sticky-note-textarea w-full h-full p-4 bg-transparent resize-none focus:outline-none"/>}
                            {item.type === 'product' && (() => { const p = sampleProducts.find(prod => prod.id === item.content.productId); return p ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" /> : <div>Product not found</div>; })()}
                            {item.type === 'drawing' && <DrawingCanvas initialDataUrl={item.content.dataUrl} onSave={(dataUrl) => updateItemContent(item.id, { ...item.content, dataUrl })} brushColor={brushColor} brushSize={brushSize} />}
                        </GridItemWrapper>
                    </div>
                ))}
            </GridLayout>
             {items.length === 0 && !error && ( <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400 -z-10"><ImageIcon className="w-16 h-16 mb-4 opacity-50" /><h3 className="text-xl font-semibold">Your Moodboard is Empty</h3><p className="mt-2">Click the plus button to start adding your ideas.</p></div>)}
            
            <div className="fixed bottom-10 right-10 z-20">
                {isMenuOpen && ( <div className="flex flex-col items-end gap-3 mb-4" style={{ animation: 'fadeIn 0.2s ease-out' }}>
                    <MenuButton icon={<PencilIcon />} label="Add Drawing" onClick={() => { addDrawing(); setIsMenuOpen(false); }} />
                    <MenuButton icon={<ShoppingBagIcon />} label="Add Product" onClick={() => { setIsProductSelectorOpen(true); setIsMenuOpen(false); }} />
                    <MenuButton icon={<StickyNoteIcon />} label="Add Note" onClick={() => { addNote(); setIsMenuOpen(false); }} />
                    <MenuButton icon={<PaletteIcon />} label="Add Palette" onClick={() => { addPalette(); setIsMenuOpen(false); }} />
                    <MenuButton icon={<SparklesIcon />} label="Generate with AI" onClick={() => { setIsGenerating(true); setIsMenuOpen(false); }} />
                    <MenuButton icon={<ImageIcon />} label="Upload Image" onClick={() => { fileInputRef.current?.click(); setIsMenuOpen(false); }} />
                </div>)}
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="w-16 h-16 rounded-full bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform" aria-label="Add to moodboard">
                    <PlusIcon className={`w-7 h-7 transition-transform duration-300 ${isMenuOpen ? 'rotate-45' : ''}`} />
                </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
            {isGenerating && <ImageGenerationModal onClose={() => setIsGenerating(false)} onImageGenerated={addImageFromAI} />}
            {isProductSelectorOpen && <ProductSelectorModal onClose={() => setIsProductSelectorOpen(false)} onProductSelected={addProduct} />}
        </div>
    );
};

// --- Helper & Modal Components (omitted for brevity, assume they exist as before)
const MenuButton: React.FC<{icon: React.ReactNode, label: string, onClick: () => void}> = ({icon, label, onClick}) => (
    <div className="flex items-center gap-3 group cursor-pointer" onClick={onClick}>
        <span className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{label}</span>
        <div className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-md text-gray-700 dark:text-gray-200">
            {icon}
        </div>
    </div>
);
const ImageGenerationModal: React.FC<{ onClose: () => void; onImageGenerated: (base64: string) => void; }> = ({ onClose, onImageGenerated }) => {
        const [prompt, setPrompt] = useState('');
        const [isLoading, setIsLoading] = useState(false);
        const [error, setError] = useState<string | null>(null);

        const handleGenerate = async () => {
            if (!prompt) { setError('Please enter a prompt.'); return; }
            setIsLoading(true);
            setError(null);
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                const response = await ai.models.generateImages({
                    model: 'imagen-4.0-generate-001',
                    prompt: prompt,
                    config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '1:1' },
                });
                onImageGenerated(response.generatedImages[0].image.imageBytes);
                onClose();
            } catch (err) {
                setError('Failed to generate image.');
            } finally {
                setIsLoading(false);
            }
        };
        
        return (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
                <div className="relative w-full max-w-lg bg-white dark:bg-[#121212] rounded-2xl shadow-2xl">
                    <div className="p-6 border-b flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Generate Image with AI</h3>
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800"><XIcon /></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., A cinematic shot..." rows={4} className="w-full p-3 bg-gray-50 dark:bg-gray-900 border rounded-lg" />
                         {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t flex justify-end">
                        <Button onClick={handleGenerate} disabled={isLoading}>
                            {isLoading ? 'Generating...' : 'Generate'}
                        </Button>
                    </div>
                </div>
            </div>
        );
    };

export default ProjectMoodboard;