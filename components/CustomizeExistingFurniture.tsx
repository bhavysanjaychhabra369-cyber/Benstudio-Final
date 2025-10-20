import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { SparklesIcon, HammerIcon } from './icons';
import Button from './Button';
import { sampleProducts, Product } from './catalogue/productData';
import { materialLibrary, Material } from '../data/materialData';

// Helper to fetch an image from a URL and convert it to base64
const imageUrlToBase64 = async (url: string): Promise<{ base64: string, mimeType: string }> => {
    // Use a CORS proxy for client-side fetching if needed, but Unsplash headers often allow this.
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64data = (reader.result as string).split(',')[1];
            resolve({ base64: base64data, mimeType: blob.type });
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

const CustomizeExistingFurniture: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const generateImage = async () => {
        if (!selectedProduct || !selectedMaterial) {
            setError('Please select a product and a material to customize.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            // Fetch and convert both images to base64
            const [productImg, materialImg] = await Promise.all([
                imageUrlToBase64(selectedProduct.imageUrl),
                imageUrlToBase64(selectedMaterial.thumbnailUrl)
            ]);

            const fullPrompt = `Take the piece of furniture from the first image and apply the texture from the second image onto its main surfaces (e.g., fabric on a chair, wood grain on a table). Additional user instructions: "${prompt || 'Apply the texture realistically.'}"`;

            const parts = [
                { inlineData: { data: productImg.base64, mimeType: productImg.mimeType } },
                { inlineData: { data: materialImg.base64, mimeType: materialImg.mimeType } },
                { text: fullPrompt }
            ];
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts },
                config: { responseModalities: [Modality.IMAGE] },
            });
            
            let foundImage = false;
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    setGeneratedImage(`data:image/png;base64,${base64ImageBytes}`);
                    foundImage = true;
                    break; 
                }
            }
            if (!foundImage) {
                 setError('The model did not return an image. Please try a different combination or prompt.');
            }

        } catch (err) {
            console.error(err);
            setError('Failed to generate image. There might be an issue with the source images or the API. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const isGenerateDisabled = isLoading || !selectedProduct || !selectedMaterial;

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Furniture Customizer</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Select a product, choose a material, and let our AI bring your vision to life.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Product Browser */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold">1. Select Product</h2>
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-3 space-y-2 h-[70vh] overflow-y-auto">
                        {sampleProducts.map(product => (
                            <button key={product.id} onClick={() => setSelectedProduct(product)} className={`w-full flex items-center gap-4 p-2 rounded-lg text-left transition-colors ${selectedProduct?.id === product.id ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                                <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                                <div>
                                    <p className="font-semibold text-sm">{product.name}</p>
                                    <p className="text-xs text-gray-500">{product.category}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Customization Panel */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold">2. Choose Material</h2>
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-3 h-[70vh] overflow-y-auto">
                        {Object.entries(materialLibrary.reduce((acc, mat) => {
                            (acc[mat.type] = acc[mat.type] || []).push(mat);
                            return acc;
                        }, {} as Record<string, Material[]>)).map(([type, materials]) => (
                            <div key={type} className="mb-4">
                                <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">{type}</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {materials.map(material => (
                                        <button key={material.id} onClick={() => setSelectedMaterial(material)} title={material.name} className={`relative aspect-square rounded-md overflow-hidden transition-all duration-200 ${selectedMaterial?.id === material.id ? 'ring-4 ring-indigo-500' : 'hover:scale-105'}`}>
                                            <img src={material.thumbnailUrl} alt={material.name} className="w-full h-full object-cover"/>
                                            <div className="absolute inset-0 bg-black/20"></div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Generation & Preview */}
                <div className="lg:col-span-8 space-y-4">
                    <h2 className="text-xl font-bold">3. Generate Your Design</h2>
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-4">
                        <div>
                            <label className="text-sm font-semibold block mb-2">Additional Instructions (Optional)</label>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={2}
                                placeholder="e.g., Make the legs silver. Add gold accents."
                                className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <Button variant="primary" className="w-full text-lg" onClick={generateImage} disabled={isGenerateDisabled}>
                            <SparklesIcon className="w-5 h-5 mr-2" />
                            {isLoading ? 'Customizing...' : 'Customize Furniture'}
                        </Button>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        
                        <div className="flex items-center justify-center bg-gray-100 dark:bg-black/20 border border-gray-200 dark:border-gray-800 rounded-xl p-2 aspect-square">
                            {isLoading && (
                                <div className="text-center">
                                    <svg className="animate-spin h-10 w-10 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    <p className="mt-4 text-gray-500 dark:text-gray-400">Applying your changes...</p>
                                </div>
                            )}
                            {!isLoading && generatedImage && (
                                <img src={generatedImage} alt="Customized furniture" className="max-h-full max-w-full rounded-lg object-contain" />
                            )}
                             {!isLoading && !generatedImage && selectedProduct && (
                                <img src={selectedProduct.imageUrl} alt="Selected furniture" className="max-h-full max-w-full rounded-lg object-contain" />
                            )}
                            {!isLoading && !generatedImage && !selectedProduct && (
                                <div className="text-center text-gray-500 dark:text-gray-400">
                                    <HammerIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/>
                                    <h3 className="font-semibold">Your customized design will appear here</h3>
                                    <p className="mt-1 text-sm">Select a product to get started.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomizeExistingFurniture;