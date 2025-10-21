import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import Button from '../Button';
import { ArrowLeftIcon, UploadIcon, SparklesIcon, XCircleIcon } from '../icons';

interface AIPlanEnhancerProps {
    onBack: () => void;
}

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve({ base64: result.split(',')[1], mimeType: file.type });
        };
        reader.onerror = (error) => reject(error);
    });
};

const AIPlanEnhancer: React.FC<AIPlanEnhancerProps> = ({ onBack }) => {
    const [sourceImage, setSourceImage] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            setError('Please upload a valid image file (PNG, JPG, etc.).');
            return;
        }
        setError(null);
        setGeneratedImage(null);
        const { base64, mimeType } = await fileToBase64(file);
        setSourceImage({ base64, mimeType, preview: URL.createObjectURL(file) });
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

    const handleEnhance = async () => {
        if (!sourceImage) {
            setError('Please upload a floor plan image first.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const imagePart = {
                inlineData: {
                    data: sourceImage.base64,
                    mimeType: sourceImage.mimeType,
                },
            };
            const textPart = {
                text: 'Analyze the uploaded floor plan image. Redraw it as a clean, black and white 2D architectural line drawing. Remove all furniture, dimensions, text labels, and background textures. The output should be an image showing only the walls, windows, and doors on a plain white background.',
            };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [imagePart, textPart] },
                config: { responseModalities: [Modality.IMAGE] },
            });
            
            const resultPart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (resultPart?.inlineData) {
                setGeneratedImage(`data:image/png;base64,${resultPart.inlineData.data}`);
            } else {
                throw new Error("The AI model did not return a valid image. Please try again.");
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to enhance the plan. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <header>
                <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4">
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to Layout Options
                </button>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">AI Floor Plan Enhancer</h2>
                <p className="mt-1 text-gray-500 dark:text-gray-400">Upload a floor plan image to convert it into a clean layout.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Upload Section */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">1. Upload Your Floor Plan</h3>
                    <div
                        onDrop={onDrop}
                        onDragOver={(e) => e.preventDefault()}
                        className="relative w-full aspect-video border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center text-center p-4 transition-colors hover:border-indigo-500 bg-white dark:bg-gray-900/50"
                    >
                        {!sourceImage ? (
                            <div className="text-gray-500 dark:text-gray-400">
                                <UploadIcon className="w-8 h-8 mx-auto mb-2" />
                                <p>Drag &amp; drop an image, or <label htmlFor="plan-upload" className="text-indigo-500 font-semibold cursor-pointer hover:underline">browse</label>.</p>
                                <input id="plan-upload" type="file" className="hidden" onChange={onFileChange} accept="image/*" />
                            </div>
                        ) : (
                            <>
                                <img src={sourceImage.preview} alt="Floor Plan Preview" className="max-h-full max-w-full rounded-md object-contain" />
                                <button onClick={() => setSourceImage(null)} className="absolute -top-2 -right-2 p-1 bg-gray-800 text-white rounded-full hover:bg-red-500 transition-colors">
                                    <XCircleIcon className="w-6 h-6" />
                                </button>
                            </>
                        )}
                    </div>
                    <Button variant="primary" className="w-full" onClick={handleEnhance} disabled={!sourceImage || isLoading}>
                        <SparklesIcon className="w-5 h-5 mr-2" />
                        {isLoading ? 'Enhancing...' : 'Enhance with AI'}
                    </Button>
                     {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                </div>

                {/* Result Section */}
                <div className="space-y-4">
                     <h3 className="text-lg font-semibold">2. AI Enhanced Plan</h3>
                     <div className="w-full aspect-video border border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center bg-gray-100 dark:bg-black/20 p-2">
                        {isLoading && (
                             <div className="text-center">
                                <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-2 text-gray-500 dark:text-gray-400">Analyzing layout...</p>
                            </div>
                        )}
                        {!isLoading && generatedImage && (
                            <img src={generatedImage} alt="Enhanced Floor Plan" className="max-h-full max-w-full rounded-md object-contain" />
                        )}
                        {!isLoading && !generatedImage && (
                            <div className="text-center text-gray-500 dark:text-gray-400">
                                <p>Your enhanced plan will appear here.</p>
                            </div>
                        )}
                     </div>
                     {generatedImage && (
                        <Button variant="secondary" className="w-full" onClick={() => alert('This feature is coming soon!')}>
                            Open in Planner
                        </Button>
                     )}
                </div>
            </div>
        </div>
    );
};

export default AIPlanEnhancer;
