import React, { useState, useEffect, useRef } from 'react';
import GridLayout from 'react-grid-layout';
import { PlusIcon, ImageIcon, SparklesIcon, PaletteIcon, GripVerticalIcon, Trash2Icon, XIcon, StickyNoteIcon, ShoppingBagIcon, ArrowLeftIcon } from '../icons';
import { GoogleGenAI } from '@google/genai';
import { Product, sampleProducts } from '../catalogue/productData';
import ProductSelectorModal from './ProductSelectorModal';

// Types
type ItemType = 'image' | 'palette' | 'text' | 'product';
interface MoodboardItem {
  id: string;
  type: ItemType;
  content: any; // for image: base64 string, for palette: string[] of hex codes, for text: string, for product: product ID (number)
}
interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

// Local Storage Hooks
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };
  return [storedValue, setValue];
}

// Props for the main component
interface ProjectMoodboardProps {
    moodboardId: string;
    moodboardName: string;
    onBack: () => void;
}

// --- Main Moodboard Component ---
const ProjectMoodboard: React.FC<ProjectMoodboardProps> = ({ moodboardId, moodboardName, onBack }) => {

    // --- Start of Inner Components ---
    const GridItemWrapper: React.FC<{ children: React.ReactNode, onRemove: () => void, className?: string }> = ({ children, onRemove, className }) => {
        return (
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
    };

    const ImageItem: React.FC<{ src: string; onRemove: () => void }> = ({ src, onRemove }) => {
       return (
           <GridItemWrapper onRemove={onRemove}>
                <img src={src} alt="moodboard item" className="w-full h-full object-cover" />
           </GridItemWrapper>
       );
    };

    const PaletteItem: React.FC<{ colors: string[]; onRemove: () => void; onColorChange: (index: number, newColor: string) => void; }> = ({ colors, onRemove, onColorChange }) => {
        const colorPickerRefs = useRef<(HTMLInputElement | null)[]>([]);
        const handleColorClick = (index: number) => {
            colorPickerRefs.current[index]?.click();
        };

        return (
            <GridItemWrapper onRemove={onRemove} className="flex flex-col">
                <div className="flex-grow flex flex-col">
                    {colors.map((color, index) => (
                        <div key={index} className="flex-1 flex items-center justify-between px-4 group/color" style={{ backgroundColor: color }} onClick={() => handleColorClick(index)}>
                            <span className="font-mono text-sm uppercase mix-blend-difference text-white">{color}</span>
                            <input ref={el => { colorPickerRefs.current[index] = el; }} type="color" value={color} onChange={(e) => onColorChange(index, e.target.value)} className="w-0 h-0 opacity-0 absolute" />
                        </div>
                    ))}
                </div>
            </GridItemWrapper>
        );
    };

    const TextItem: React.FC<{ text: string; onRemove: () => void; onTextChange: (newText: string) => void; }> = ({ text, onRemove, onTextChange }) => {
        return (
            <GridItemWrapper onRemove={onRemove}>
                <textarea
                    value={text}
                    onChange={(e) => onTextChange(e.target.value)}
                    placeholder="Type your note..."
                    className="w-full h-full p-4 bg-transparent resize-none focus:outline-none text-gray-800 dark:text-gray-200 text-sm"
                />
            </GridItemWrapper>
        );
    };
    
    const ProductItem: React.FC<{ productId: number, onRemove: () => void }> = ({ productId, onRemove }) => {
        const product = sampleProducts.find(p => p.id === productId);

        if (!product) {
            return (
                <GridItemWrapper onRemove={onRemove}>
                    <div className="w-full h-full bg-red-100 dark:bg-red-900 flex items-center justify-center p-4 text-red-700 dark:text-red-300">
                        <p>Product not found.</p>
                    </div>
                </GridItemWrapper>
            );
        }

        return (
            <GridItemWrapper onRemove={onRemove}>
                <div className="w-full h-full flex flex-col bg-white dark:bg-gray-900/50">
                    <div className="w-full flex-grow overflow-hidden">
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2 border-t border-gray-200 dark:border-gray-800 flex-shrink-0 backdrop-blur-sm">
                        <h3 className="text-xs font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
                        <p className="mt-0.5 text-xs text-indigo-500 dark:text-indigo-400 font-medium">{product.price}</p>
                    </div>
                </div>
            </GridItemWrapper>
        );
    };
    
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
                const base64ImageBytes = response.generatedImages[0].image.imageBytes;
                onImageGenerated(`data:image/jpeg;base64,${base64ImageBytes}`);
                onClose();
            } catch (err) {
                console.error(err);
                setError('Failed to generate image. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };
        
        return (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ animation: 'modal-fade-in 0.3s ease-out' }}>
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
                <div className="relative w-full max-w-lg bg-white dark:bg-[#121212] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800" style={{ animation: 'modal-content-slide-in 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}>
                    <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Generate Image with AI</h3>
                        <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"><XIcon /></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., A cinematic shot of a minimalist chair in a sunlit loft..." rows={4} className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-colors" />
                         {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800 flex justify-end">
                        <button onClick={handleGenerate} disabled={isLoading} className="px-6 py-2.5 rounded-lg font-semibold text-base text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center">
                            {isLoading ? (
                                <><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating...</>
                            ) : 'Generate'}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // --- End of Inner Components ---

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);
    const [items, setItems] = useLocalStorage<MoodboardItem[]>(`moodboardItems-${moodboardId}`, []);
    const [layout, setLayout] = useLocalStorage<LayoutItem[]>(`moodboardLayout-${moodboardId}`, []);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const addNewItem = (newItem: MoodboardItem, w = 4, h = 4) => {
        setItems(prev => [...prev, newItem]);
        setLayout(prev => [...prev, { i: newItem.id, x: (prev.length * w) % 12, y: Infinity, w, h }]);
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const base64 = e.target?.result as string;
                addNewItem({ id: `img-${Date.now()}`, type: 'image', content: base64 }, 4, 4);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const addImageFromAI = (base64: string) => {
         addNewItem({ id: `ai-${Date.now()}`, type: 'image', content: base64 }, 4, 4);
    };

    const addPalette = () => {
        const defaultPalette = ['#1a1a1a', '#4a4a4a', '#9b9b9b', '#e6e6e6', '#ffffff'];
        addNewItem({ id: `pal-${Date.now()}`, type: 'palette', content: defaultPalette }, 3, 5);
    };
    
    const addNote = () => {
        addNewItem({ id: `note-${Date.now()}`, type: 'text', content: 'Type your note...' }, 3, 3);
    };

    const addProduct = (product: Product) => {
        addNewItem({ id: `prod-${product.id}-${Date.now()}`, type: 'product', content: product.id }, 3, 4);
    };

    const removeItem = (id: string) => {
        setItems(items.filter(item => item.id !== id));
        setLayout(layout.filter(l => l.i !== id));
    };

    const updatePaletteColor = (id: string, colorIndex: number, newColor: string) => {
        setItems(items.map(item => {
            if (item.id === id && item.type === 'palette') {
                const newColors = [...item.content];
                newColors[colorIndex] = newColor;
                return { ...item, content: newColors };
            }
            return item;
        }));
    };

    const updateNoteText = (id: string, newText: string) => {
        setItems(items.map(item => {
            if (item.id === id && item.type === 'text') {
                return { ...item, content: newText };
            }
            return item;
        }));
    };

    const renderItem = (item: MoodboardItem) => {
        switch (item.type) {
            case 'image':
                return <ImageItem src={item.content} onRemove={() => removeItem(item.id)} />;
            case 'palette':
                return <PaletteItem colors={item.content} onRemove={() => removeItem(item.id)} onColorChange={(index, newColor) => updatePaletteColor(item.id, index, newColor)} />;
            case 'text':
                return <TextItem text={item.content} onRemove={() => removeItem(item.id)} onTextChange={(newText) => updateNoteText(item.id, newText)} />;
            case 'product':
                return <ProductItem productId={item.content} onRemove={() => removeItem(item.id)} />;
            default:
                return null;
        }
    };

    return (
        <div className="relative min-h-[600px]">
             <div className="mb-6 flex items-center gap-4">
                <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to Moodboards
                </button>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{moodboardName}</h1>
            </div>

             <GridLayout
                className="layout"
                layout={layout}
                cols={12}
                rowHeight={50}
                width={1050}
                onLayoutChange={(newLayout) => setLayout(newLayout)}
                draggableHandle=".drag-handle"
            >
                {items.map(item => (
                    <div key={item.id}>
                        {renderItem(item)}
                    </div>
                ))}
            </GridLayout>

            {items.length === 0 && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400 -z-10">
                    <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold">Your Moodboard is Empty</h3>
                    <p className="mt-2">Click the plus button to start adding your ideas.</p>
                </div>
            )}
            
            <div className="fixed bottom-10 right-10 z-20">
                {isMenuOpen && (
                    <div className="flex flex-col items-end gap-3 mb-4" style={{ animation: 'fadeIn 0.2s ease-out' }}>
                        <MenuButton icon={<ShoppingBagIcon />} label="Add Product" onClick={() => { setIsProductSelectorOpen(true); setIsMenuOpen(false); }} />
                        <MenuButton icon={<StickyNoteIcon />} label="Add Note" onClick={() => { addNote(); setIsMenuOpen(false); }} />
                        <MenuButton icon={<PaletteIcon />} label="Add Palette" onClick={() => { addPalette(); setIsMenuOpen(false); }} />
                        <MenuButton icon={<SparklesIcon />} label="Generate with AI" onClick={() => { setIsGenerating(true); setIsMenuOpen(false); }} />
                        <MenuButton icon={<ImageIcon />} label="Upload Image" onClick={() => { fileInputRef.current?.click(); setIsMenuOpen(false); }} />
                    </div>
                )}
                <button 
                    onClick={() => setIsMenuOpen(!isMenuOpen)} 
                    className="w-16 h-16 rounded-full bg-gray-900 dark:bg-white text-white dark:text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                    aria-label="Add to moodboard"
                >
                    <PlusIcon className={`w-7 h-7 transition-transform duration-300 ${isMenuOpen ? 'rotate-45' : ''}`} />
                </button>
            </div>

            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
            {isGenerating && <ImageGenerationModal onClose={() => setIsGenerating(false)} onImageGenerated={addImageFromAI} />}
            {isProductSelectorOpen && <ProductSelectorModal onClose={() => setIsProductSelectorOpen(false)} onProductSelected={addProduct} />}
        </div>
    );
};

const MenuButton: React.FC<{icon: React.ReactNode, label: string, onClick: () => void}> = ({icon, label, onClick}) => (
    <div className="flex items-center gap-3 group cursor-pointer" onClick={onClick}>
        <span className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{label}</span>
        <div className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-md text-gray-700 dark:text-gray-200">
            {icon}
        </div>
    </div>
)


export default ProjectMoodboard;