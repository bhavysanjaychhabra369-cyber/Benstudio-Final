import React, { useState } from 'react';
import { Project } from '../../types';
import { Product } from '../catalogue/productData';
import { GoogleGenAI, Modality } from '@google/genai';
import Button from '../Button';
import { SparklesIcon, ImageIcon } from '../icons';

// Local Storage Hook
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

const imageUrlToBase64 = async (url: string): Promise<{ base64: string, mimeType: string }> => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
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

interface ProjectLooksGeneratorProps {
    project: Project;
}

const ProjectLooksGenerator: React.FC<ProjectLooksGeneratorProps> = ({ project }) => {
    const [selectedProducts] = useLocalStorage<Product[]>(`project-${project.name}-products`, []);
    const [savedLooks, setSavedLooks] = useLocalStorage<string[]>(`project-${project.name}-looks`, []);
    
    const [roomPrompt, setRoomPrompt] = useState('A photorealistic, bright, modern living room with large windows and light oak floors.');
    const [currentLook, setCurrentLook] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerateLook = async () => {
        if (selectedProducts.length === 0) {
            setError("Please add some products to the project first.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setCurrentLook(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            const imageParts = await Promise.all(
                selectedProducts.map(async (p) => {
                    const { base64, mimeType } = await imageUrlToBase64(p.imageUrl);
                    return { inlineData: { data: base64, mimeType } };
                })
            );

            const fullPrompt = `Generate a photorealistic image of a ${roomPrompt}, professionally styled and furnished with all of the following items shown in the subsequent images:`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [{ text: fullPrompt }, ...imageParts] },
                config: { responseModalities: [Modality.IMAGE] },
            });
            
            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                const newLook = `data:image/png;base64,${imagePart.inlineData.data}`;
                setCurrentLook(newLook);
                setSavedLooks(prev => [newLook, ...prev]);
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
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 aspect-video flex items-center justify-center">
                    {isLoading && (
                        <div className="text-center">
                            <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <p className="mt-2 text-gray-500 dark:text-gray-400">Generating your look...</p>
                        </div>
                    )}
                    {!isLoading && currentLook && (
                        <img src={currentLook} alt="Generated room look" className="max-h-full max-w-full rounded-lg object-contain" />
                    )}
                     {!isLoading && !currentLook && (
                        <div className="text-center text-gray-500 dark:text-gray-400 p-8">
                            <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/>
                            <h3 className="text-xl font-semibold">Your generated look will appear here</h3>
                            <p className="mt-1">Describe a room style and click "Generate Look".</p>
                        </div>
                    )}
                </div>
                 <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                     <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Saved Looks ({savedLooks.length})</h2>
                     {savedLooks.length > 0 ? (
                        <div className="flex gap-4 overflow-x-auto pb-2">
                             {savedLooks.map((look, index) => (
                                <button key={index} onClick={() => setCurrentLook(look)} className={`flex-shrink-0 w-32 h-20 rounded-lg overflow-hidden border-2 transition-all ${currentLook === look ? 'border-indigo-500' : 'border-transparent hover:border-indigo-400'}`}>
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
