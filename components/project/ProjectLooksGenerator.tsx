import React, { useState } from 'react';
import { Project } from '../../types';
// FIX: Product type should be imported from types.ts, not from productData.ts.
import { Product } from '../../types';
import { GoogleGenAI, Modality } from '@google/genai';
import Button from '../Button';
import { SparklesIcon, ImageIcon } from '../icons';
import { imageUrlToBase64 } from '../../lib/imageUtils';
import { useLocalStorage } from '../../hooks/useLocalStorage';


interface ProjectLooksGeneratorProps {
    project: Project;
}

const ProjectLooksGenerator: React.FC<ProjectLooksGeneratorProps> = ({ project }) => {
    const [selectedProducts] = useLocalStorage<Product[]>(`project-${project.name}-products`, []);
    const [savedLooks, setSavedLooks] = useLocalStorage<string[]>(`project-${project.name}-looks`, []);
    
    const [roomPrompt, setRoomPrompt] = useState('A photorealistic, bright, modern living room with large windows and light oak floors.');
    const [generatedLooks, setGeneratedLooks] = useState<string[]>([]);
    const [selectedLook, setSelectedLook] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerateLook = async () => {
        if (selectedProducts.length === 0) {
            setError("Please add some products to the project first.");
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
                    const { base64, mimeType } = await imageUrlToBase64(p.imageUrl);
                    return { inlineData: { data: base64, mimeType } };
                })
            );

            const lookVariations = [
                'a photorealistic wide-angle shot showing the entire room layout and style',
                'a stylish medium shot focusing on the main seating or focal area',
                'an artistic close-up shot of a particular corner, showcasing textures and details'
            ];

            const allNewLooks: string[] = [];
            
            for (const variation of lookVariations) {
                const fullPrompt = `Generate ${variation}. The room is a ${roomPrompt}. It must be professionally staged and include all of the following furniture items, which are provided in the subsequent images:`;
                
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: { parts: [{ text: fullPrompt }, ...imageParts] },
                    config: { responseModalities: [Modality.IMAGE] },
                });
                
                const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                if (imagePart?.inlineData) {
                    const newLook = `data:image/png;base64,${imagePart.inlineData.data}`;
                    allNewLooks.push(newLook);
                    setGeneratedLooks(prev => [...prev, newLook]);
                    if (allNewLooks.length === 1) {
                         setSelectedLook(newLook);
                    }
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
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Controls Panel */}
            <div className="lg:col-span-1 space-y-6">
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Selected Products ({selectedProducts.length})</h2>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {selectedProducts.length > 0 ? selectedProducts.map(p => (
                            <div key={p.id} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                                <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-cover rounded-md flex-shrink-0" />
                                <p className="text-sm font-medium">{p.name}</p>
                            </div>
                        )) : <p className="text-sm text-gray-500">Go to the 'Products' tab to add items.</p>}
                    </div>
                 </div>
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Room Style</h2>
                     <textarea
                        value={roomPrompt}
                        onChange={(e) => setRoomPrompt(e.target.value)}
                        rows={4}
                        className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-indigo-500"
                    />
                    <Button variant="primary" className="w-full" onClick={handleGenerateLook} disabled={isLoading || selectedProducts.length === 0}>
                        <SparklesIcon className="w-5 h-5 mr-2" />
                        {isLoading ? 'Generating...' : 'Generate Look'}
                    </Button>
                     {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                 </div>
            </div>
            {/* Generator Output */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 aspect-video flex flex-col items-center justify-center">
                    <div className="flex-grow w-full flex items-center justify-center min-h-0">
                        {isLoading && generatedLooks.length === 0 && (
                            <div className="text-center">
                                <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                <p className="mt-2 text-gray-500 dark:text-gray-400">Generating your look...</p>
                            </div>
                        )}
                        {!isLoading && selectedLook && (
                            <img src={selectedLook} alt="Generated room look" className="max-h-full max-w-full rounded-lg object-contain" />
                        )}
                         {!isLoading && !selectedLook && (
                            <div className="text-center text-gray-500 dark:text-gray-400 p-8">
                                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/>
                                <h3 className="text-xl font-semibold">Your generated look will appear here</h3>
                                <p className="mt-1">Describe a room style and click "Generate Look".</p>
                            </div>
                        )}
                    </div>
                    {generatedLooks.length > 0 && (
                        <div className="flex-shrink-0 pt-4 w-full">
                            <div className="flex items-center justify-center gap-4 p-2 bg-gray-200/50 dark:bg-black/20 rounded-lg">
                                {generatedLooks.map((look, index) => (
                                    <button key={index} onClick={() => setSelectedLook(look)} className={`flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-all ${selectedLook === look ? 'border-indigo-500' : 'border-transparent hover:border-indigo-400'}`}>
                                        <img src={look} alt={`Generated look ${index + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                                {isLoading && generatedLooks.length < 3 && (
                                     [...Array(3 - generatedLooks.length)].map((_, i) => (
                                        <div key={i} className="flex-shrink-0 w-24 h-16 rounded-lg bg-gray-300 dark:bg-gray-700 animate-pulse flex items-center justify-center">
                                            <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                        </div>
                                     ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                     <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Saved Looks ({savedLooks.length})</h2>
                     {savedLooks.length > 0 ? (
                        <div className="flex gap-4 overflow-x-auto pb-2">
                             {savedLooks.map((look, index) => (
                                <button key={index} onClick={() => { setSelectedLook(look); setGeneratedLooks([]); }} className={`flex-shrink-0 w-32 h-20 rounded-lg overflow-hidden border-2 transition-all ${selectedLook === look && generatedLooks.length === 0 ? 'border-indigo-500' : 'border-transparent hover:border-indigo-400'}`}>
                                    <img src={look} alt={`Saved look ${index + 1}`} className="w-full h-full object-cover" />
                                </button>
                             ))}
                        </div>
                     ) : (
                         <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-4">No looks generated for this project yet.</p>
                     )}
                 </div>
            </div>
        </div>
    );
};

export default ProjectLooksGenerator;