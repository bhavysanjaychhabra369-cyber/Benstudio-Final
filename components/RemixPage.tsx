import React, { useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import Button from './Button';
import { SparklesIcon, GitMergeIcon } from './icons';
import { useProducts } from '../hooks/useProducts';
import { imageUrlToBase64 } from '../lib/imageUtils';
import { Product } from '../types';

const styleOptions = ['Modern', 'Minimalist', 'Scandinavian', 'Bohemian', 'Industrial', 'Mid-Century Modern'];
const roomOptions = ['Living Room', 'Bedroom', 'Dining Room', 'Home Office', 'Kitchen'];
const colorOptions = ['Neutral Tones', 'Cool Blues & Greens', 'Warm Earth Tones', 'Monochromatic Grays', 'Vibrant & Colorful'];
const budgetOptions = [
    { name: 'Affordable', value: 'an affordable, budget-friendly' },
    { name: 'Mid-Range', value: 'a stylish mid-range' },
    { name: 'Luxury', value: 'a high-end, luxury' },
];

interface GeneratedLook {
    image: string;
    products: Product[];
}

const FormSelect: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }> = ({ label, value, onChange, options }) => (
    <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">{label}</label>
        <select value={value} onChange={onChange} className="w-full p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);

const RadioGroup: React.FC<{ label: string; value: string; onChange: (value: string) => void; options: { name: string; value: string }[] }> = ({ label, value, onChange, options }) => (
     <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">{label}</label>
        <div className="flex flex-col gap-2">
            {options.map(opt => (
                <button key={opt.name} onClick={() => onChange(opt.name)} className={`w-full p-3 text-left rounded-lg border transition-colors ${value === opt.name ? 'bg-indigo-100 dark:bg-indigo-900/50 border-indigo-500' : 'bg-gray-50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700 hover:border-indigo-400'}`}>
                    {opt.name}
                </button>
            ))}
        </div>
    </div>
);


const RemixPage: React.FC = () => {
    const [style, setStyle] = useState('Modern');
    const [room, setRoom] = useState('Living Room');
    const [color, setColor] = useState('Neutral Tones');
    const [budget, setBudget] = useState('Mid-Range');
    const [generatedLooks, setGeneratedLooks] = useState<GeneratedLook[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { products, loading: productsLoading } = useProducts();

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedLooks([]);

        if (products.length < 16) {
            setError("Product library is too small to generate 4 unique looks. Please try again later.");
            setIsLoading(false);
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const selectedBudget = budgetOptions.find(b => b.name === budget)!.value;

            // Shuffle products once to get random selections
            const shuffledProducts = [...products].sort(() => 0.5 - Math.random());

            // Generate 4 variations in parallel, each with a unique set of products
            const generationPromises = Array.from({ length: 4 }).map(async (_, index) => {
                // Select 4 unique products for this look
                const lookProducts = shuffledProducts.slice(index * 4, (index * 4) + 4);
                if (lookProducts.length < 4) return null;

                // Convert product images to base64
                const imageParts = await Promise.all(
                    lookProducts.map(async (p) => {
                        const { base64, mimeType } = await imageUrlToBase64(p.imageUrl);
                        return { inlineData: { data: base64, mimeType } };
                    })
                );

                const textPrompt = `Generate a photorealistic, unique interior design concept for a ${style} ${room}.
                The color palette should be based on ${color}.
                The overall aesthetic should reflect ${selectedBudget} budget.
                You MUST incorporate all the furniture items provided in the following images into the scene naturally.
                Arrange them to create a cohesive and beautiful space. This is Variation ${index + 1} of 4, so ensure it looks different from other potential variations.
                The final image should be a professional, high-quality photograph of the room.`;
                
                const allParts = [{ text: textPrompt }, ...imageParts];

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: { parts: allParts },
                    config: { responseModalities: [Modality.IMAGE] },
                });

                const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                if (imagePart?.inlineData) {
                    const imageUrl = `data:image/png;base64,${imagePart.inlineData.data}`;
                    return { image: imageUrl, products: lookProducts };
                }
                return null;
            });

            const results = await Promise.all(generationPromises);
            const validLooks = results.filter((look): look is GeneratedLook => look !== null);
            
            if (validLooks.length === 0) {
                 throw new Error("The AI failed to generate any images. Please try again with different settings.");
            }

            setGeneratedLooks(validLooks);

        } catch (err: any) {
            setError(err.message || 'Failed to generate images. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Design Remix</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Generate multiple design combinations featuring Bentchair products based on your preferences.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-3">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-6 sticky top-24">
                        <h2 className="text-xl font-bold">Your Preferences</h2>
                        <FormSelect label="Style" value={style} onChange={e => setStyle(e.target.value)} options={styleOptions} />
                        <FormSelect label="Room Type" value={room} onChange={e => setRoom(e.target.value)} options={roomOptions} />
                        <FormSelect label="Color Palette" value={color} onChange={e => setColor(e.target.value)} options={colorOptions} />
                        <RadioGroup label="Budget" value={budget} onChange={setBudget} options={budgetOptions} />
                        <Button variant="primary" onClick={handleGenerate} disabled={isLoading || productsLoading} className="w-full !py-4 text-base">
                            <SparklesIcon className="w-5 h-5 mr-2" />
                            {productsLoading ? 'Loading Products...' : isLoading ? 'Generating...' : 'Generate Remix'}
                        </Button>
                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                    </div>
                </div>

                <div className="lg:col-span-9">
                    {isLoading && (
                        <div className="flex items-center justify-center h-96">
                            <div className="text-center">
                                <svg className="animate-spin h-10 w-10 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-4 text-gray-500 dark:text-gray-400">Remixing your ideas with Bentchair products...</p>
                            </div>
                        </div>
                    )}

                    {!isLoading && generatedLooks.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 content-enter-animation">
                            {generatedLooks.map((look, index) => (
                                <div key={index} className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col">
                                    <div className="group relative aspect-video">
                                        <img src={look.image} alt={`Generated design ${index + 1}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                        <span className="absolute top-3 right-3 bg-black/50 text-white text-xs font-semibold px-2 py-1 rounded-full">Option {index + 1}</span>
                                    </div>
                                    <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-3">Products Used:</h4>
                                        <ul className="space-y-2">
                                            {look.products.map(product => (
                                                <li key={product.id} className="flex items-center gap-2">
                                                    <img src={product.imageUrl} alt={product.name} className="w-8 h-8 rounded object-cover flex-shrink-0" />
                                                    <div className="text-xs min-w-0">
                                                        <p className="font-medium truncate text-gray-700 dark:text-gray-300">{product.name}</p>
                                                        <p className="text-gray-500 dark:text-gray-400">{product.price}</p>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {!isLoading && generatedLooks.length === 0 && (
                         <div className="flex items-center justify-center h-96 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
                            <div className="text-center text-gray-500 dark:text-gray-400 p-8">
                                <GitMergeIcon className="w-16 h-16 mx-auto mb-4 opacity-50"/>
                                <h3 className="text-xl font-semibold">Your generated combinations will appear here</h3>
                                <p className="mt-1">Fill out the preferences and click "Generate Remix" to start.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RemixPage;