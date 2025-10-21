import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { SparklesIcon, UploadIcon, XCircleIcon, RugIcon } from './icons';
import Button from './Button';

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = (error) => reject(error);
    });
};

const RugPriceCalculator: React.FC<{ onPriceChange: (price: number) => void }> = ({ onPriceChange }) => {
    const [shape, setShape] = useState('rectangle');
    const [material, setMaterial] = useState('wool');
    const [size, setSize] = useState(5);

    const calculatedPrice = useMemo(() => {
        const basePrice = 150;
        const shapeMultiplier: { [key: string]: number } = { rectangle: 1, round: 1.2, runner: 0.9 };
        const materialMultiplier: { [key: string]: number } = { wool: 1.5, jute: 1.1, synthetic: 0.8 };
        const sizeCost = size * 50;
        
        const total = (basePrice + sizeCost) * shapeMultiplier[shape] * materialMultiplier[material];
        onPriceChange(total);
        return total;
    }, [shape, material, size, onPriceChange]);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    return (
        <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl space-y-6">
            <h3 className="text-xl font-semibold">Price Estimator</h3>
            <div className="space-y-4">
                <Select label="Shape" value={shape} setValue={setShape} options={['rectangle', 'round', 'runner']} />
                <Select label="Material" value={material} setValue={setMaterial} options={['wool', 'jute', 'synthetic']} />
                <Slider label="Size / Scale" value={size} setValue={setSize} />
            </div>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
                <p className="text-gray-600 dark:text-gray-400">Estimated Price:</p>
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(calculatedPrice)}</p>
            </div>
        </div>
    );
};

const Select: React.FC<{ label: string; value: string; setValue: (value: string) => void; options: string[] }> = ({ label, value, setValue, options }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{label}</label>
        <select
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500 capitalize"
        >
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);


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

const CustomRugGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [referenceImage, setReferenceImage] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [estimatedPrice, setEstimatedPrice] = useState(0);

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
        if (!prompt) {
            setError('Please enter a prompt to generate an image.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);
        setSelectedImage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const variations = [
                'a top-down view of the full rug design on a plain studio background',
                'a detailed close-up of the rug texture and pattern',
                'the rug styled in a photorealistic room setting'
            ];

            for (const variation of variations) {
                let fullPrompt: string;
                const parts: any[] = [];
                
                if (referenceImage) {
                    parts.push({ inlineData: { data: referenceImage.base64, mimeType: referenceImage.mimeType } });
                    fullPrompt = `Using the reference image as inspiration, create a new rug design based on the following description: "${prompt}". Generate an image showing ${variation}.`;
                } else {
                    fullPrompt = `Generate an image of a rug with this description: "${prompt}". Show ${variation}.`;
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
                    throw new Error(`The model failed to generate the '${variation}'.`);
                }
            }

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to generate image variations. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Custom Rug Generator</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Design unique rug designs with AI assistance.</p>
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
                                placeholder="e.g., An art deco rug with geometric gold lines on a navy blue background, high pile."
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
                                {isLoading ? 'Generating...' : 'Generate Rug'}
                            </Button>
                        </div>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    </div>
                     {generatedImages.length > 0 && (
                        <div className="content-enter-animation">
                            <RugPriceCalculator onPriceChange={setEstimatedPrice} />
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
                                <RugIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/>
                                <h3 className="text-xl font-semibold">Your rug design will appear here</h3>
                                <p className="mt-1">Fill out the details to get started.</p>
                            </div>
                        )}
                        {selectedImage && (
                            <img src={selectedImage} alt="Generated rug" className="max-h-full max-w-full rounded-lg object-contain" />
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
                                        <img src={image} alt={`Variation ${index + 1}`} className="w-full h-full object-cover" />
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

export default CustomRugGenerator;
