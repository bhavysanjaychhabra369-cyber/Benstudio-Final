import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { SparklesIcon, UploadIcon, XCircleIcon, RugIcon } from './icons';
import Button from './Button';
import { CustomRugDesign } from '../types';
import { fileToBase64, dataUrlToFile } from '../lib/imageUtils';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

// --- Helper & Sub-components ---

// Mock data for rug pricing rules. In a real app, this would be fetched from a Supabase table.
const rugPricingRules = [
    { material: 'Wool', pile_height: 'Low', price_per_sqm: 120 },
    { material: 'Wool', pile_height: 'Medium', price_per_sqm: 150 },
    { material: 'Wool', pile_height: 'High', price_per_sqm: 180 },
    { material: 'Jute', pile_height: 'Low', price_per_sqm: 80 },
    { material: 'Jute', pile_height: 'Medium', price_per_sqm: 95 },
    { material: 'Synthetic', pile_height: 'Low', price_per_sqm: 60 },
    { material: 'Synthetic', pile_height: 'Medium', price_per_sqm: 75 },
];

const Slider: React.FC<{ label: string; value: number; setValue: (value: number) => void, min?: number, max?: number, step?: number, suffix?: string }> = ({ label, value, setValue, min = 0, max = 100, step = 1, suffix = '' }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <div className="flex items-center gap-4">
            <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => setValue(parseInt(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            <span className="text-sm font-semibold w-16 text-right">{value}{suffix}</span>
        </div>
    </div>
);

const CustomRugGenerator: React.FC = () => {
    const { user } = useAuth();
    const [designSpecs, setDesignSpecs] = useState<Omit<CustomRugDesign, 'id' | 'user_id' | 'generated_pattern_url' | 'pricing_info' | 'reference_images'>>({
        name: 'My Custom Rug', description: '', style: 'Geometric', material: 'Wool', pile_height: 'Medium', shape: 'Rectangle',
        dimensions: { width: 200, length: 300 }, ai_prompt: 'A bold art deco pattern with gold lines on a navy blue background.'
    });
    const [referenceImages, setReferenceImages] = useState<File[]>([]);
    const [generatedPattern, setGeneratedPattern] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Pricing State
    const [complexity, setComplexity] = useState(5); // 1-10 scale
    const [markup, setMarkup] = useState(50); // percentage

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

    const priceBreakdown = useMemo(() => {
        const { width, length } = designSpecs.dimensions;
        const area_sqm = (width / 100) * (length / 100);
        
        const rule = rugPricingRules.find(r => r.material === designSpecs.material && r.pile_height === designSpecs.pile_height) 
                     || rugPricingRules[0];
        const cost_per_sqm = rule.price_per_sqm;
        
        const production_cost = area_sqm * cost_per_sqm * (1 + (complexity / 10));
        const designer_earning = production_cost * (markup / 100);
        const retail_price = production_cost + designer_earning;
        return { area_sqm, cost_per_sqm, production_cost, markup_percent: markup, retail_price, designer_earning };
    }, [designSpecs.dimensions, designSpecs.material, designSpecs.pile_height, complexity, markup]);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedPattern(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            const fullPrompt = `Generate a single, photorealistic, top-down view of a custom rug pattern.
            The final image should look like a professional product photograph of the rug laid flat on a neutral studio floor.
            
            Design Specifications:
            - Style: ${designSpecs.style}
            - Material Appearance: ${designSpecs.material} with a ${designSpecs.pile_height} pile.
            - Shape: ${designSpecs.shape}
            - Creative Prompt: "${designSpecs.ai_prompt}"
            - Reference: ${referenceImages.length > 0 ? 'Use the uploaded images as strong inspiration for the pattern and colors.' : 'No reference images provided.'}`;
            
            const imageParts = await Promise.all(
                referenceImages.map(async (file) => {
                    const { base64, mimeType } = await fileToBase64(file);
                    return { inlineData: { data: base64, mimeType } };
                })
            );

            const parts = [{ text: fullPrompt }, ...imageParts];
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts },
                config: { responseModalities: [Modality.IMAGE] },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                setGeneratedPattern(`data:image/png;base64,${imagePart.inlineData.data}`);
            } else {
                throw new Error("The AI failed to generate an image. Please try a different prompt.");
            }
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = async () => {
        if (!user || !generatedPattern) {
            setError("Cannot save without a user and a generated pattern.");
            return;
        }
        setIsSaving(true);
        setError(null);
        try {
            const file = await dataUrlToFile(generatedPattern, `${designSpecs.name.replace(/\s+/g, '_')}.png`);
            const filePath = `${user.id}/custom_rugs/${Date.now()}_${file.name}`;
            const { data, error } = await supabase.storage.from('looks').upload(filePath, file);
            if (error) throw new Error(`Image upload failed: ${error.message}`);
            const { data: { publicUrl } } = supabase.storage.from('looks').getPublicUrl(data.path);

            const designToSave: CustomRugDesign = {
                ...designSpecs,
                user_id: user.id,
                generated_pattern_url: publicUrl,
                pricing_info: priceBreakdown,
                reference_images: [], // Placeholder for future implementation of reference image saving
            };

            const { error: dbError } = await supabase.from('custom_rug_designs').insert(designToSave);
            if (dbError) throw new Error(`Database save failed: ${dbError.message}. Ensure 'custom_rug_designs' table exists with correct columns and RLS policies.`);

            alert("Rug design saved successfully!");

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Custom Rug Generator</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Design unique rug patterns with AI assistance.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: Form */}
                <div className="lg:col-span-3 space-y-6">
                     <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                        <h3 className="font-semibold mb-3">Design Specifications</h3>
                        <div className="space-y-4">
                            <input name="name" value={designSpecs.name} onChange={handleSpecChange} placeholder="Design Name" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            <textarea name="description" value={designSpecs.description} onChange={handleSpecChange} placeholder="Description..." rows={2} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            <select name="style" value={designSpecs.style} onChange={handleSpecChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"><option>Geometric</option><option>Abstract</option><option>Floral</option><option>Minimalist</option></select>
                            <select name="material" value={designSpecs.material} onChange={handleSpecChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"><option>Wool</option><option>Jute</option><option>Synthetic</option></select>
                            <select name="pile_height" value={designSpecs.pile_height} onChange={handleSpecChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"><option>Low</option><option>Medium</option><option>High</option></select>
                             <select name="shape" value={designSpecs.shape} onChange={handleSpecChange} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"><option>Rectangle</option><option>Round</option><option>Runner</option></select>
                            <div className="grid grid-cols-2 gap-2">
                                <input type="number" name="width" value={designSpecs.dimensions.width} onChange={handleDimensionChange} placeholder="W (cm)" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                                <input type="number" name="length" value={designSpecs.dimensions.length} onChange={handleDimensionChange} placeholder="L (cm)" className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                            </div>
                        </div>
                    </div>
                     <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                         <h3 className="font-semibold mb-3">AI Prompt</h3>
                         <textarea name="ai_prompt" value={designSpecs.ai_prompt} onChange={handleSpecChange} placeholder="Describe the pattern..." rows={3} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border rounded"/>
                    </div>
                </div>
                
                {/* Center: Output */}
                <div className="lg:col-span-6">
                    <div className="space-y-4">
                        <div className="aspect-square bg-gray-100 dark:bg-black/20 border border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center p-4">
                            {isLoading && <div className="text-center"><p>Generating pattern...</p></div>}
                            {!isLoading && generatedPattern && <img src={generatedPattern} alt="Generated rug pattern" className="max-h-full max-w-full rounded-lg object-contain"/>}
                            {!isLoading && !generatedPattern && <div className="text-center text-gray-500"><RugIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/> <p>Your rug pattern will appear here</p></div>}
                        </div>
                        <Button variant="primary" className="w-full text-lg" onClick={handleGenerate} disabled={isLoading}>
                            <SparklesIcon className="w-5 h-5 mr-2" />{isLoading ? 'Generating...' : 'Generate Rug Pattern'}
                        </Button>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    </div>
                </div>

                {/* Right: Price & Save */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                        <h3 className="font-semibold mb-3">Reference Images (up to 5)</h3>
                        <label htmlFor="ref-upload-rug" className="cursor-pointer text-center block w-full p-4 border-2 border-dashed rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50"><UploadIcon className="w-6 h-6 mx-auto mb-1"/> Add Images</label>
                        <input id="ref-upload-rug" type="file" multiple accept="image/*" className="hidden" onChange={e => handleImageUpload(e.target.files)} />
                    </div>
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-4">
                        <h3 className="font-semibold">Pricing</h3>
                        <Slider label="Pattern Complexity" value={complexity} setValue={setComplexity} min={1} max={10} step={1} />
                        <Slider label="Designer Markup" value={markup} setValue={setMarkup} suffix="%" />
                        <div className="text-sm space-y-2 pt-2 border-t dark:border-gray-700">
                             <div className="flex justify-between"><span>Area:</span> <span className="font-medium">{priceBreakdown.area_sqm.toFixed(2)} m²</span></div>
                             <div className="flex justify-between"><span>Cost/sqm:</span> <span className="font-medium">${priceBreakdown.cost_per_sqm.toFixed(2)}</span></div>
                            <div className="flex justify-between"><span>Production Cost:</span> <span className="font-medium">${priceBreakdown.production_cost.toFixed(2)}</span></div>
                            <div className="flex justify-between"><span>Designer Earning:</span> <span className="font-medium text-green-600 dark:text-green-400">${priceBreakdown.designer_earning.toFixed(2)}</span></div>
                            <div className="flex justify-between text-base font-bold"><span>Retail Price:</span> <span>${priceBreakdown.retail_price.toFixed(2)}</span></div>
                        </div>
                    </div>
                    <Button variant="secondary" className="w-full" onClick={handleSave} disabled={isSaving || !generatedPattern}>
                        {isSaving ? 'Saving...' : 'Save Design'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CustomRugGenerator;
