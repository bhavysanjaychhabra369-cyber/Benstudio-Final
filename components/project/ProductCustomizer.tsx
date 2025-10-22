import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Project, Product, Material } from '../../types';
import Button from '../Button';
import { SparklesIcon, HammerIcon, ArrowLeftIcon, ChevronDownIcon } from '../icons';
import { imageUrlToBase64, dataUrlToFile } from '../../lib/imageUtils';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import ProxiedImage from '../ProxiedImage';

interface ProductCustomizerProps {
    project: Project;
    product: Product;
    onBack: () => void;
    onSave: () => void;
}

const ProductCustomizer: React.FC<ProductCustomizerProps> = ({ project, product, onBack, onSave }) => {
    const { user } = useAuth();
    const [prompt, setPrompt] = useState('');
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [materialsLoading, setMaterialsLoading] = useState(true);

    const [activeTab, setActiveTab] = useState('materials');
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({ Fabric: true, Wood: true, Metal: true });

    const toggleSection = (section: string) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    useEffect(() => {
        const fetchMaterials = async () => {
            setMaterialsLoading(true);
            const { data, error: dbError } = await supabase
                .from('materials')
                .select('*')
                .order('type')
                .order('name');
            
            if (dbError) {
                console.error('Error fetching materials:', dbError);
                setError("Failed to load materials library.");
            } else if (data) {
                const formattedData = data.map(m => ({ ...m, thumbnailUrl: m.image_url || m.thumbnail_url || m.thumbnailUrl || m.image || m.default_image || m.transparent_image }));
                setMaterials(formattedData);
            }
            setMaterialsLoading(false);
        };
        fetchMaterials();
    }, []);

    const groupedMaterials = useMemo(() => {
        // FIX: Explicitly cast the initial value for reduce to ensure correct type inference for `groupedMaterials`.
        return materials.reduce((acc, mat) => {
            (acc[mat.type] = acc[mat.type] || []).push(mat);
            return acc;
        }, {} as Record<string, Material[]>);
    }, [materials]);


    const generateImage = async () => {
        if (!selectedMaterial) {
            setError('Please select a material to customize.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            const [productImg, materialImg] = await Promise.all([
                imageUrlToBase64(product.imageUrl),
                imageUrlToBase64(selectedMaterial.thumbnailUrl)
            ]);

            const fullPrompt = `Take the piece of furniture from the first image and apply the texture from the second image onto its main surfaces (e.g., fabric on a chair, wood grain on a table). Additional user instructions: "${prompt || 'Apply the texture realistically.'}". Isolate the final furniture piece on a plain studio background.`;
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
            
            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                setGeneratedImage(`data:image/png;base64,${imagePart.inlineData.data}`);
            } else {
                 setError('The model did not return an image. Please try a different combination or prompt.');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to generate image.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSaveToProject = async () => {
        if (!generatedImage || !selectedMaterial || !user) {
            setError("Cannot save without a generated image, selected material, and user session.");
            return;
        }
        setIsSaving(true);
        setError(null);

        try {
            const file = await dataUrlToFile(generatedImage, `custom-${product.id}-${Date.now()}.png`);
            const filePath = `${user.id}/${project.id}/custom_products/${file.name}`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('looks')
                .upload(filePath, file);

            if (uploadError) throw new Error(`Storage Error: ${uploadError.message}. Make sure the 'looks' bucket exists and has correct RLS policies.`);
            
            const { data: { publicUrl } } = supabase.storage.from('looks').getPublicUrl(uploadData.path);

            const customProductData: Product = {
                ...product,
                id: `${product.id}-custom-${Date.now()}`,
                sku: `${product.sku}-CUST`,
                name: `${product.name} (Custom - ${selectedMaterial.name})`,
                is_customized: true,
                customized_image_url: publicUrl,
                imageUrl: product.imageUrl,
                customization_details: {
                    material_name: selectedMaterial.name,
                    prompt: prompt,
                },
            };

            const { error: insertError } = await supabase
                .from('project_products')
                .insert({ project_id: project.id, product_data: customProductData });

            if (insertError) throw new Error(`Database Error: ${insertError.message}. Check RLS policies on 'project_products' table.`);
            
            onSave();

        } catch (err: any) {
            setError(err.message);
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <header className="mb-6">
                 <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4">
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to Products
                </button>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Product Customizer</h2>
                <p className="mt-1 text-gray-500 dark:text-gray-400">Applying new materials to: <span className="font-semibold text-gray-700 dark:text-gray-300">{product.name}</span></p>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Column: Original Product */}
                <div className="lg:col-span-3">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Original</h3>
                    <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-2">
                        <div className="aspect-square bg-white dark:bg-gray-800 rounded-lg flex items-center justify-center p-2">
                            <ProxiedImage src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                        </div>
                        <div className="text-center pt-2">
                            <p className="font-semibold text-sm truncate">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.price}</p>
                        </div>
                    </div>
                </div>

                {/* Center Column: Generated Variant */}
                <div className="lg:col-span-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Your Customization</h3>
                    <div className="aspect-square bg-gray-100 dark:bg-black/20 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex items-center justify-center">
                        {isLoading && <div className="text-center"><svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p className="mt-2 text-sm text-gray-500">Generating...</p></div>}
                        {!isLoading && generatedImage && <ProxiedImage src={generatedImage} alt="Customized" className="max-h-full max-w-full rounded-lg object-contain" />}
                        {!isLoading && !generatedImage && <div className="text-center text-gray-500"><HammerIcon className="w-12 h-12 mx-auto mb-2 opacity-50"/><p>Your design will appear here.</p></div>}
                    </div>
                </div>

                {/* Right Column: Controls */}
                <div className="lg:col-span-4">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl h-full flex flex-col">
                        <div className="flex border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
                            <button onClick={() => setActiveTab('materials')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'materials' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}>Materials</button>
                            <button onClick={() => setActiveTab('refine')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'refine' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}>Refine</button>
                        </div>
                        <div className="flex-grow p-4 overflow-y-auto">
                            {activeTab === 'materials' && (
                                <div className="space-y-4">
                                    {materialsLoading ? <p className="text-sm text-center text-gray-500 py-4">Loading library...</p> : 
                                    // FIX: Renamed `materials` variable in map to `materialGroup` to avoid shadowing the state variable.
                                    Object.entries(groupedMaterials).map(([type, materialGroup]) => (
                                        <div key={type}>
                                            <button onClick={() => toggleSection(type)} className="w-full flex justify-between items-center py-2">
                                                <h4 className="font-semibold text-gray-800 dark:text-gray-200">{type}</h4>
                                                <ChevronDownIcon className={`w-5 h-5 text-gray-500 transition-transform ${openSections[type] ? '' : '-rotate-90'}`} />
                                            </button>
                                            {openSections[type] && <div className="grid grid-cols-4 gap-3 mt-2">
                                                {materialGroup.map(material => (
                                                    <button key={material.id} onClick={() => setSelectedMaterial(material)} title={material.name} className={`relative aspect-square rounded-lg overflow-hidden transition-all duration-200 ${selectedMaterial?.id === material.id ? 'ring-4 ring-offset-2 dark:ring-offset-gray-900 ring-indigo-500' : 'hover:opacity-80'}`}>
                                                        <ProxiedImage src={material.thumbnailUrl} alt={material.name} className="w-full h-full object-cover"/>
                                                    </button>
                                                ))}
                                            </div>}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {activeTab === 'refine' && (
                                <div className="space-y-4">
                                    <label className="text-sm font-semibold block">Additional Instructions</label>
                                    <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5} placeholder="e.g., Make the legs silver. Add gold accents." className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-indigo-500" />
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-3 flex-shrink-0">
                             {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                             <Button variant="primary" onClick={generateImage} disabled={isLoading || !selectedMaterial} className="w-full !py-3">
                                <SparklesIcon className="w-5 h-5 mr-2" />
                                {isLoading ? 'Generating...' : 'Generate Variant'}
                            </Button>
                            <Button variant="secondary" onClick={handleSaveToProject} disabled={isSaving || !generatedImage} className="w-full !py-3">
                                {isSaving ? 'Saving...' : 'Save to Project'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCustomizer;
