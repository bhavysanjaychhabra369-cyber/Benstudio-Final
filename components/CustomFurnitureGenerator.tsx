import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { SparklesIcon, UploadIcon, XCircleIcon, SofaIcon, GearIcon } from './icons';
import Button from './Button';
import LogoIcon from './icons/LogoIcon';

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = (error) => reject(error);
    });
};

const PriceCalculator: React.FC<{ onPriceChange: (price: number) => void }> = ({ onPriceChange }) => {
    const [material, setMaterial] = useState(5);
    const [complexity, setComplexity] = useState(5);
    const [size, setSize] = useState(5);

    const calculatedPrice = useMemo(() => {
        const basePrice = 500;
        const materialCost = material * 100;
        const complexityCost = complexity * 150;
        const sizeCost = size * 200;
        const total = basePrice + materialCost + complexityCost + sizeCost;
        onPriceChange(total);
        return total;
    }, [material, complexity, size, onPriceChange]);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    return (
        <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl space-y-6">
            <h3 className="text-xl font-semibold">Price Estimator</h3>
            <div className="space-y-4">
                <Slider label="Material Quality" value={material} setValue={setMaterial} />
                <Slider label="Design Complexity" value={complexity} setValue={setComplexity} />
                <Slider label="Size / Scale" value={size} setValue={setSize} />
            </div>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
                <p className="text-gray-600 dark:text-gray-400">Estimated Price:</p>
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(calculatedPrice)}</p>
            </div>
        </div>
    );
};

const Slider: React.FC<{ label: string; value: number; setValue: (value: number) => void }> = ({ label, value, setValue }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input
            type="range"
            min="1"
            max="10"
            value={value}
            onChange={(e) => setValue(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
    </div>
);


const CustomFurnitureGenerator: React.FC = () => {
    const [showLoader, setShowLoader] = useState(true);
    const [prompt, setPrompt] = useState('');
    const [referenceImage, setReferenceImage] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [estimatedPrice, setEstimatedPrice] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowLoader(false);
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    const handleImageUpload = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            setError('Please upload a valid image file.');
            return;
        }
        setError(null);
        const base64 = await fileToBase64(file);
        setReferenceImage({ base64, mimeType: file.type, preview: URL.createObjectURL(file) });
    };

    const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) handleImageUpload(file);
    }, []);

    const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) handleImageUpload(file);
    };
    
    const generateImage = async () => {
        if (!prompt && !referenceImage) {
            setError('Please describe your vision or upload a reference image.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);
        setSelectedImage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const angles = [
                'a front view',
                'a three-quarter perspective view',
                'a side view'
            ];
            
            for (const angle of angles) {
                let fullPrompt: string;
                const parts: any[] = [];
                
                if (referenceImage) {
                    parts.push({ inlineData: { data: referenceImage.base64, mimeType: referenceImage.mimeType } });
                    fullPrompt = `Using the reference image, generate a photorealistic image of the furniture. ${prompt}. Show ${angle} of the result. Isolate the furniture on a plain studio background.`;
                } else {
                    fullPrompt = `Generate a photorealistic image showing ${angle} of the following piece of furniture: ${prompt}. Isolate the furniture on a plain studio background.`;
                }
                parts.push({ text: fullPrompt });

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: { parts },
                    config: { responseModalities: [Modality.IMAGE] },
                });

                const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                if (imagePart?.inlineData) {
                    const imageUrl = `data:image/png;base64,${imagePart.inlineData.data}`;
                    
                    setGeneratedImages(prev => [...prev, imageUrl]);
                    if (!selectedImage) {
                         setSelectedImage(imageUrl);
                    }
                } else {
                     throw new Error(`The model failed to generate the '${angle}'.`);
                }
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to generate images. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (showLoader) {
        return (
            <div 
                className="flex flex-col items-center justify-center h-full min-h-[70vh]" 
                style={{ animation: 'fadeOut 0.5s ease-in-out 2.5s forwards' }}
            >
                <div className="content-enter-animation text-center" style={{ animationDuration: '1s' }}>
                    <div className="relative w-32 h-32 mx-auto mb-6">
                        <GearIcon className="absolute top-0 left-0 w-16 h-16 text-gray-400 dark:text-gray-600" style={{ animation: 'spin 10s linear infinite' }} />
                        <GearIcon className="absolute bottom-0 right-0 w-24 h-24 text-gray-500 dark:text-gray-700" style={{ animation: 'spin-reverse 8s linear infinite' }} />
                    </div>
                    <LogoIcon />
                </div>
            </div>
        );
    }

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Custom Furniture Generator</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Design unique furniture pieces with AI assistance.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left column: Controls */}
                <div>
                    <div className="space-y-6">
                        <div>
                            <label className="text-lg font-semibold block mb-2">1. Describe your vision</label>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={4}
                                placeholder="e.g., A minimalist armchair in a boucle fabric, with light oak legs, Scandinavian style."
                                className="w-full p-3 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            />
                        </div>
                        <div>
                            <label className="text-lg font-semibold block mb-2">2. Add a reference image (optional)</label>
                            <div
                                onDrop={onDrop}
                                onDragOver={(e) => e.preventDefault()}
                                className="relative w-full aspect-video border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center text-center p-4 transition-colors hover:border-indigo-500 bg-white dark:bg-gray-900/50"
                            >
                                {!referenceImage ? (
                                    <div className="text-gray-500 dark:text-gray-400">
                                        <UploadIcon className="w-8 h-8 mx-auto mb-2" />
                                        <p>Drag & drop an image here, or <label htmlFor="file-upload" className="text-indigo-500 font-semibold cursor-pointer hover:underline">browse files</label>.</p>
                                        <input id="file-upload" type="file" className="hidden" onChange={onFileChange} accept="image/*" />
                                    </div>
                                ) : (
                                    <>
                                        <img src={referenceImage.preview} alt="Reference" className="max-h-full max-w-full rounded-md object-contain" />
                                        <button onClick={() => setReferenceImage(null)} className="absolute -top-2 -right-2 p-1 bg-gray-800 text-white rounded-full hover:bg-red-500 transition-colors">
                                            <XCircleIcon className="w-6 h-6" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                        <div>
                            <Button variant="primary" className="w-full text-lg" onClick={generateImage} disabled={isLoading}>
                                <SparklesIcon className="w-5 h-5 mr-2" />
                                {isLoading ? 'Generating...' : 'Generate Furniture'}
                            </Button>
                        </div>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    </div>
                     {generatedImages.length > 0 && (
                        <div className="content-enter-animation">
                            <PriceCalculator onPriceChange={setEstimatedPrice} />
                        </div>
                     )}
                </div>

                {/* Right column: Output */}
                <div className="flex flex-col items-center justify-between bg-gray-100 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 aspect-square">
                     <div className="flex-grow w-full flex items-center justify-center relative min-h-0">
                        {isLoading && generatedImages.length === 0 && (
                            <div className="text-center">
                                <svg className="animate-spin h-10 w-10 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-4 text-gray-500 dark:text-gray-400">Generating your design...</p>
                            </div>
                        )}
                        {!isLoading && !selectedImage && (
                            <div className="text-center text-gray-500 dark:text-gray-400">
                                <SofaIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/>
                                <h3 className="text-xl font-semibold">Your design will appear here</h3>
                                <p className="mt-1">Fill out the details to get started.</p>
                            </div>
                        )}
                        {selectedImage && (
                             <img src={selectedImage} alt="Generated furniture" className="max-h-full max-w-full rounded-lg object-contain" />
                        )}
                    </div>

                    {generatedImages.length > 0 && (
                        <div className="flex-shrink-0 pt-4 w-full">
                            <div className="flex items-center justify-center gap-2 p-2 bg-gray-200/50 dark:bg-black/20 rounded-lg">
                                {generatedImages.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(image)}
                                        className={`w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${selectedImage === image ? 'border-indigo-500' : 'border-transparent hover:border-gray-400'}`}
                                    >
                                        <img src={image} alt={`Angle ${index + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                                {isLoading && generatedImages.length < 3 && (
                                     <div className="w-16 h-16 rounded-md bg-gray-300 dark:bg-gray-700 flex items-center justify-center animate-pulse">
                                        <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                     </div>
                                 )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomFurnitureGenerator;
