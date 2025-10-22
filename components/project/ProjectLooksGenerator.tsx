import React, { useState, useEffect } from 'react';
import { Project, ProjectProduct, ProjectLook } from '../../types';
import { GoogleGenAI, Modality } from '@google/genai';
import Button from '../Button';
import { SparklesIcon, ImageIcon } from '../icons';
import { imageUrlToBase64, dataUrlToFile } from '../../lib/imageUtils';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';


interface ProjectLooksGeneratorProps {
    project: Project;
}

const ProjectLooksGenerator: React.FC<ProjectLooksGeneratorProps> = ({ project }) => {
    const { user } = useAuth();
    const [selectedProducts, setSelectedProducts] = useState<ProjectProduct[]>([]);
    const [savedLooks, setSavedLooks] = useState<ProjectLook[]>([]);
    
    const [roomPrompt, setRoomPrompt] = useState('A photorealistic, bright, modern living room with large windows and light oak floors.');
    const [generatedLooks, setGeneratedLooks] = useState<string[]>([]);
    const [selectedLook, setSelectedLook] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isLooksLoading, setIsLooksLoading] = useState(true);
    const [isProductsLoading, setIsProductsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

     useEffect(() => {
        const fetchLooks = async () => {
            setIsLooksLoading(true);
            const { data, error } = await supabase
                .from('project_looks')
                .select('*')
                .eq('project_id', project.id)
                .order('created_at', { ascending: false });
            if (error) {
                console.error("Failed to fetch looks", error);
                setError("Failed to load saved looks. Ensure the 'project_looks' table exists and RLS policies are correct.");
            } else {
                setSavedLooks(data || []);
            }
            setIsLooksLoading(false);
        };
        fetchLooks();
    }, [project.id]);
    
    useEffect(() => {
        const fetchSelectedProducts = async () => {
            setIsProductsLoading(true);
            const { data, error } = await supabase
                .from('project_products')
                .select('*')
                .eq('project_id', project.id);
            if (error) {
                console.error("Error fetching selected products for looks:", error);
            } else {
                setSelectedProducts(data || []);
            }
            setIsProductsLoading(false);
        };
        fetchSelectedProducts();
    }, [project.id]);

    const handleGenerateLook = async () => {
        if (selectedProducts.length === 0) {
            setError("Please add some products to the project first.");
            return;
        }
        if (!user) {
            setError("You must be logged in to generate looks.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedLooks([]);
        setSelectedLook(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            const imageParts = await Promise.all(
                selectedProducts.map(async (p) => {
                    const { base64, mimeType } = await imageUrlToBase64(p.product_data.imageUrl);
                    return { inlineData: { data: base64, mimeType } };
                })
            );

            const lookVariations = [
                'a photorealistic wide-angle shot showing the entire room layout and style',
                'a stylish medium shot focusing on the main seating or focal area',
                'an artistic close-up shot of a particular corner, showcasing textures and details'
            ];

            const allNewLooks: ProjectLook[] = [];
            
            for (const variation of lookVariations) {
                const fullPrompt = `Generate ${variation}. The room is a ${roomPrompt}. It must be professionally staged and include all of the following furniture items, which are provided in the subsequent images:`;
                
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: { parts: [{ text: fullPrompt }, ...imageParts] },
                    config: { responseModalities: [Modality.IMAGE] },
                });
                
                const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                if (imagePart?.inlineData) {
                    const newLookBase64 = `data:image/png;base64,${imagePart.inlineData.data}`;
                    
                    const file = await dataUrlToFile(newLookBase64, `look-${project.id}-${Date.now()}.png`);
                    const filePath = `${user.id}/${project.id}/${file.name}`;
                    const { data: uploadData, error: uploadError } = await supabase.storage
                        .from('looks')
                        .upload(filePath, file);

                    if (uploadError) throw new Error(`Failed to upload look: ${uploadError.message}. Ensure you have a 'looks' storage bucket and RLS policies are configured.`);
                    
                    const { data: { publicUrl } } = supabase.storage.from('looks').getPublicUrl(uploadData.path);
                    
                    const { data: dbData, error: dbError } = await supabase
                        .from('project_looks')
                        .insert({ project_id: project.id, image_url: publicUrl })
                        .select()
                        .single();
                    
                    if (dbError || !dbData) throw new Error(`Failed to save look to database: ${dbError?.message}`);

                    allNewLooks.push(dbData);
                    setGeneratedLooks(prev => [...prev, dbData.image_url]);
                    if (allNewLooks.length === 1) setSelectedLook(dbData.image_url);
                } else {
                     console.warn(`Could not generate look variation: ${variation}`);
                }
            }
            
            if (allNewLooks.length > 0) {
                setSavedLooks(prev => [...allNewLooks, ...prev]);
            } else {
                throw new Error("The AI did not return a valid image. Please try a different prompt or combination of products.");
            }

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to generate the look. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const isReadyToGenerate = !isProductsLoading && selectedProducts.length > 0;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Side: Controls & Selected Products */}
            <div className="lg:col-span-4 space-y-6">
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-xl font-bold mb-4">1. Define the Space</h3>
                    <textarea 
                        value={roomPrompt}
                        onChange={e => setRoomPrompt(e.target.value)}
                        rows={4}
                        className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"
                    />
                </div>
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-xl font-bold mb-4">2. Selected Products ({selectedProducts.length})</h3>
                    <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                        {isProductsLoading && <p className="text-sm text-gray-500">Loading products...</p>}
                        {!isProductsLoading && selectedProducts.length === 0 && <p className="text-sm text-gray-500">No products added to this project yet. Go to the 'Products' tab to add some.</p>}
                        {selectedProducts.map(p => (
                             <div key={p.id} className="flex items-center gap-3">
                                <img src={p.product_data.imageUrl} alt={p.product_data.name} className="w-12 h-12 object-cover rounded-md flex-shrink-0"/>
                                <div>
                                    <p className="text-sm font-medium">{p.product_data.name}</p>
                                    <p className="text-xs text-gray-500">{p.product_data.price}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="sticky top-24">
                    <Button variant="primary" onClick={handleGenerateLook} disabled={!isReadyToGenerate || isLoading} className="w-full !py-4 text-base">
                        <SparklesIcon className="w-5 h-5 mr-2"/>
                        {isLoading ? 'Generating...' : 'Generate 3 Looks'}
                    </Button>
                    {error && <p className="mt-2 text-sm text-red-500 text-center">{error}</p>}
                </div>
            </div>

            {/* Right Side: Generated & Saved Looks */}
            <div className="lg:col-span-8 space-y-8">
                {/* Generation Area */}
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-xl font-bold mb-4">Generated Looks</h3>
                    <div className="aspect-video bg-gray-100 dark:bg-black/20 rounded-lg flex items-center justify-center mb-4">
                        {isLoading && generatedLooks.length === 0 && (
                            <div className="text-center">
                                <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                <p className="mt-2 text-gray-500 dark:text-gray-400">Staging your room... (This can take a moment)</p>
                            </div>
                        )}
                        {selectedLook && <img src={selectedLook} alt="Generated Look" className="w-full h-full object-contain rounded-lg" />}
                        {!isLoading && !selectedLook && (
                            <div className="text-center text-gray-500 dark:text-gray-400 p-8">
                                <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50"/>
                                <p className="font-semibold">Your generated looks will appear here</p>
                            </div>
                        )}
                    </div>
                    {generatedLooks.length > 0 && (
                        <div className="grid grid-cols-3 gap-4">
                            {generatedLooks.map((look, i) => (
                                <button key={i} onClick={() => setSelectedLook(look)} className={`aspect-video rounded-lg overflow-hidden border-2 transition-colors ${selectedLook === look ? 'border-indigo-500' : 'border-transparent hover:border-gray-400'}`}>
                                    <img src={look} alt={`Look ${i+1}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                            {isLoading && generatedLooks.length < 3 && (
                                <div className="aspect-video bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse"></div>
                            )}
                        </div>
                    )}
                </div>
                {/* Saved Looks */}
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-xl font-bold mb-4">Saved Looks ({savedLooks.length})</h3>
                    {isLooksLoading && <p className="text-sm text-gray-500">Loading saved looks...</p>}
                    {!isLooksLoading && savedLooks.length === 0 && <p className="text-sm text-gray-500">No looks saved for this project yet.</p>}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {savedLooks.map(look => (
                            <div key={look.id} className="group relative aspect-video rounded-lg overflow-hidden">
                                <img src={look.image_url} alt={`Saved look from ${look.created_at}`} className="w-full h-full object-cover"/>
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button onClick={() => setSelectedLook(look.image_url)} className="text-white text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm">View</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectLooksGenerator;