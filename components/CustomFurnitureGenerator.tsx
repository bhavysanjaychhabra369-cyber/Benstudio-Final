import React, { useState, useCallback } from 'react';
// FIX: Import Modality from @google/genai to resolve reference error.
import { GoogleGenAI, Modality } from '@google/genai';
import { SparklesIcon, UploadIcon, XCircleIcon, SofaIcon, Trash2Icon } from './icons';
import Button from './Button';
import { CustomFurnitureDesign } from '../types';
import { fileToBase64, dataUrlToFile } from '../lib/imageUtils';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

// Helper to convert file object to a previewable URL
const fileToPreview = (file: File): string => URL.createObjectURL(file);

// Sub-components
const Slider: React.FC<{ label: string; value: number; setValue: (value: number) => void, min?: number, max?: number, step?: number, suffix?: string }> = ({ label, value, setValue, min = 0, max = 100, step = 1, suffix = '' }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <div className="flex items-center gap-4">
            <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => setValue(parseInt(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            <span className="text-sm font-semibold w-16 text-right">{value}{suffix}</span>
        </div>
    </div>
);

const CustomFurnitureGenerator: React.FC = () => {
    const { user } = useAuth();
    const [designSpecs, setDesignSpecs] = useState<Omit<CustomFurnitureDesign, 'id' | 'user_id' | 'generated_images' | 'pricing_info' | 'reference_images'>>({
        name: 'My Custom Armchair', description: '', furniture_type: 'Armchair', style: 'Modern', material: 'Boucle Fabric',
        dimensions: { width: 80, height: 90, depth: 85 }, ai_prompt: 'A minimalist armchair with clean lines.'
    });
    const [referenceImages, setReferenceImages] = useState<File[]>([]);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Pricing State
    const [complexity, setComplexity] = useState(5); // 1-10 scale
    const [markup, setMarkup] = useState(40); // percentage

    const handleSpecChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setDesignSpecs(prev => ({ ...prev, [name]: value }));
    };

    const handleDimensionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDesignSpecs(prev => ({ ...prev, dimensions: { ...prev.dimensions, [name]: parseFloat(value) || 0 } }));
    };

    const handleImageUpload = (files: FileList | null) => {
        if (!files) return;
        const newFiles = Array.from(files).slice(0, 5 - referenceImages.length);
        setReferenceImages(prev => [...prev, ...newFiles]);
    };
    
    const removeReferenceImage = (index: number) => {
        setReferenceImages(prev => prev.filter((_, i) => i !== index));
    };

    const priceBreakdown = React.useMemo(() => {
        const { width, height, depth } = designSpecs.dimensions;
        const volume = (width * height * depth) / 1_000_000; // in cubic meters
        const materialBaseCost = 500; // $/m^3 for a standard material
        const production_cost = (volume * materialBaseCost) * (1 + (complexity / 10));
        const designer_earning = production_cost * (markup / 100);
        const retail_price = production_cost + designer_earning;
        return { production_cost, markup_percent: markup, retail_price, designer_earning };
    }, [designSpecs.dimensions, complexity, markup]);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            // Base prompt construction
            const basePrompt = `Generate a photorealistic image of a custom piece of furniture with the following specifications:
            - Type: ${designSpecs.furniture_type}
            - Style: ${designSpecs.style}
            - Material: ${designSpecs.material}
            - Description: ${designSpecs.description}
            - User's creative prompt: "${designSpecs.ai_prompt}"
            The final image must be isolated on a plain, neutral studio background.`;

            const imageParts = await Promise.all(
                referenceImages.map(async (file) => {
                    const { base64, mimeType } = await fileToBase64(file);
                    return { inlineData: { data: base64, mimeType } };
                })
            );
            
            const referencePrompt = imageParts.length > 0 ? 'Use the following uploaded images as a strong visual reference for the design.' : '';

            const views = [
                'a front view of the furniture',
                'a side view of the furniture',
                'a three-quarter perspective view of the furniture',
                'the furniture styled in a suitable, high-end room setting'
            ];
            
            const results = await Promise.all(views.map(async view => {
                 const fullPrompt = `${basePrompt}\n- View: ${view}\n${referencePrompt}`;
                 const parts = [{ text: fullPrompt }, ...imageParts];
                 const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: { parts },
                    config: { responseModalities: [Modality.IMAGE] },
                });
                const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                return imagePart ? `data:image/png;base64,${imagePart.inlineData.data}` : null;
            }));

            const validResults = results.filter((r): r is string => r !== null);
            if(validResults.length === 0) throw new Error("The AI failed to generate any images.");
            
            setGeneratedImages(validResults);

        } catch (err: any) {
            setError(err.message || "An unknown error occurred during image generation.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = async () => {
        if (!user || generatedImages.length === 0) {
            setError("Cannot save without a user and generated images.");
            return;
        }
        setIsSaving(true);
        setError(null);
        try {
            // 1. Upload images to storage
            const uploadedImageUrls = await Promise.all(generatedImages.map(async (img, i) => {
                const file = await dataUrlToFile(img, `${designSpecs.name.replace(/\s+/g, '_')}_${i}.png`);
                const filePath = `${user.id}/custom_furniture/${Date.now()}_${file.name}`;
                const { data, error } = await supabase.storage.from('looks').upload(filePath, file);
                if (error) throw new Error(`Image upload failed: ${error.message}`);
                return supabase.storage.from('looks').getPublicUrl(data.path).data.publicUrl;
            }));

            const referenceImageUrls = await Promise.all(referenceImages.map(async (img, i) => {
                const filePath = `${user.id}/custom_furniture/references/${Date.now()}_${img.name}`;
                const { data, error } = await supabase.storage.from('looks').upload(filePath, img);
                 if (error) throw new Error(`Reference image upload failed: ${error.message}`);
                return supabase.storage.from('looks').getPublicUrl(data.path).data.publicUrl;
            }));

            // 2. Prepare data for DB
            const designToSave: CustomFurnitureDesign = {
                ...designSpecs,
                user_id: user.id,
                generated_images: uploadedImageUrls,
                reference_images: referenceImageUrls,
                pricing_info: priceBreakdown,
            };

            // 3. Insert into DB
            const { error: dbError } = await supabase.from('custom_furniture_designs').insert(designToSave);
            if (dbError) throw new Error(`Database save failed: ${dbError.message}. Ensure 'custom_furniture_designs' table exists with correct columns and RLS policies.`);

            alert("Design saved successfully!");

        } catch (err: any) {
            setError(err.message);
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Custom Furniture Generator</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Design unique furniture pieces with AI assistance.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: Form */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                        <h3 className="font-semibold mb-3">Design Specifications</h3>
                        <div className="space-y-4">
                            <input name="name" value={designSpecs.name} onChange={handleSpecChange} placeholder="Design Name" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            <textarea name="description" value={designSpecs.description} onChange={handleSpecChange} placeholder="Description..." rows={2} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            <select name="furniture_type" value={designSpecs.furniture_type} onChange={handleSpecChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"><option>Armchair</option><option>Sofa</option><option>Coffee Table</option><option>Sideboard</option><option>Bed Frame</option></select>
                            <select name="style" value={designSpecs.style} onChange={handleSpecChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"><option>Modern</option><option>Minimalist</option><option>Scandinavian</option><option>Industrial</option></select>
                            <input name="material" value={designSpecs.material} onChange={handleSpecChange} placeholder="Main Material" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            <div className="grid grid-cols-3 gap-2">
                                <input type="number" name="width" value={designSpecs.dimensions.width} onChange={handleDimensionChange} placeholder="W (cm)" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                                <input type="number" name="height" value={designSpecs.dimensions.height} onChange={handleDimensionChange} placeholder="H (cm)" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                                <input type="number" name="depth" value={designSpecs.dimensions.depth} onChange={handleDimensionChange} placeholder="D (cm)" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            </div>
                        </div>
                    </div>
                     <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                         <h3 className="font-semibold mb-3">AI Prompt</h3>
                         <textarea name="ai_prompt" value={designSpecs.ai_prompt} onChange={handleSpecChange} placeholder="Describe your vision..." rows={3} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                    </div>
                </div>
                
                {/* Center: Output */}
                <div className="lg:col-span-6">
                    <div className="space-y-4">
                        <div className="aspect-video bg-gray-100 dark:bg-black/20 border border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center p-4">
                            {isLoading && <div className="text-center"><p>Generating images...</p></div>}
                            {!isLoading && generatedImages.length > 0 && <img src={generatedImages[3] || generatedImages[0]} alt="Generated furniture" className="max-h-full max-w-full rounded-lg object-contain"/>}
                            {!isLoading && generatedImages.length === 0 && <div className="text-center text-gray-500"><SofaIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/> <p>Your design will appear here</p></div>}
                        </div>
                        <div className="grid grid-cols-4 gap-4">
                            {isLoading && Array(4).fill(0).map((_, i) => <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse"></div>)}
                            {!isLoading && generatedImages.map((img, i) => <div key={i} className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"><img src={img} alt={`view ${i+1}`} className="w-full h-full object-cover" /></div>)}
                        </div>
                        <Button variant="primary" className="w-full text-lg" onClick={handleGenerate} disabled={isLoading}>
                            <SparklesIcon className="w-5 h-5 mr-2" />{isLoading ? 'Generating...' : 'Generate Furniture'}
                        </Button>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    </div>
                </div>

                {/* Right: Price & Save */}
                <div className="lg:col-span-3 space-y-6">
                     <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                        <h3 className="font-semibold mb-3">Reference Images (up to 5)</h3>
                        <div className="grid grid-cols-3 gap-2 mb-2">
                             {referenceImages.map((file, i) => (
                                <div key={i} className="relative aspect-square">
                                    <img src={fileToPreview(file)} alt="reference" className="w-full h-full object-cover rounded" />
                                    <button onClick={() => removeReferenceImage(i)} className="absolute -top-1 -right-1 p-0.5 bg-red-500 text-white rounded-full"><XCircleIcon className="w-4 h-4" /></button>
                                </div>
                            ))}
                        </div>
                        <label htmlFor="ref-upload" className="cursor-pointer text-center block w-full p-4 border-2 border-dashed rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50"><UploadIcon className="w-6 h-6 mx-auto mb-1"/> Add Images</label>
                        <input id="ref-upload" type="file" multiple accept="image/*" className="hidden" onChange={e => handleImageUpload(e.target.files)} />
                    </div>
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-4">
                        <h3 className="font-semibold">Pricing</h3>
                        <Slider label="Design Complexity" value={complexity} setValue={setComplexity} min={1} max={10} step={1} />
                        <Slider label="Designer Markup" value={markup} setValue={setMarkup} suffix="%" />
                        <div className="text-sm space-y-2 pt-2 border-t dark:border-gray-700">
                            <div className="flex justify-between"><span>Production Cost:</span> <span className="font-medium">{priceBreakdown.production_cost.toFixed(2)}</span></div>
                            <div className="flex justify-between"><span>Designer Earning:</span> <span className="font-medium text-green-600 dark:text-green-400">{priceBreakdown.designer_earning.toFixed(2)}</span></div>
                            <div className="flex justify-between text-base font-bold"><span>Retail Price:</span> <span>{priceBreakdown.retail_price.toFixed(2)}</span></div>
                        </div>
                    </div>
                    <Button variant="secondary" className="w-full" onClick={handleSave} disabled={isSaving || generatedImages.length === 0}>
                        {isSaving ? 'Saving...' : 'Save Design'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CustomFurnitureGenerator;
