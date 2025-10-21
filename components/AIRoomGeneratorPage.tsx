import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import Button from './Button';
import { SparklesIcon, CheckIcon, VideoIcon, ChevronRightIcon } from './icons';
import InteractiveRoomCanvas from './room-generator/InteractiveRoomCanvas';
import ObjectLibrary from './room-generator/ObjectLibrary';
import { Product } from '../types';
import { useProducts } from '../../hooks/useProducts';
import { imageUrlToBase64 } from '../lib/imageUtils';


export type PlacedFurniture = {
    id: string;
    productId: string | number;
    imageUrl: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
};

type Step = 1 | 2 | 3 | 4;

const Stepper: React.FC<{ currentStep: Step }> = ({ currentStep }) => {
    const steps = ["Create Room", "Place Furniture", "Render Scene", "Create Video"];
    return (
        <nav aria-label="Progress">
            <ol role="list" className="flex items-center">
                {steps.map((stepName, stepIdx) => (
                    <li key={stepName} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
                         <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className={`h-0.5 w-full ${stepIdx < currentStep -1 ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
                        </div>
                        <div className={`relative flex h-8 w-8 items-center justify-center rounded-full ${stepIdx < currentStep ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}>
                           {stepIdx < currentStep -1 && <CheckIcon className="h-5 w-5 text-white" aria-hidden="true" />}
                           {stepIdx === currentStep -1 && <span className="h-2.5 w-2.5 rounded-full bg-white dark:bg-gray-900" aria-hidden="true" />}
                        </div>
                        <p className={`mt-3 text-sm font-medium ${stepIdx < currentStep ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>{stepName}</p>
                    </li>
                ))}
            </ol>
        </nav>
    );
};

const getPlacementDescription = (item: PlacedFurniture, containerWidth: number, containerHeight: number): string => {
    const centerX = item.x + item.width / 2;
    const centerY = item.y + item.height / 2;

    let horizontal = '';
    if (centerX < containerWidth * 0.35) {
        horizontal = 'on the left side';
    } else if (centerX > containerWidth * 0.65) {
        horizontal = 'on the right side';
    } else {
        horizontal = 'in the center';
    }

    let vertical = '';
    if (centerY < containerHeight * 0.4) {
        vertical = 'towards the back';
    } else if (centerY > containerHeight * 0.7) {
        vertical = 'in the foreground';
    } else {
        vertical = 'in the middle';
    }
    
    if (horizontal === 'in the center' && vertical === 'in the middle') {
        return 'in the center of the room';
    }
    
    return `${horizontal}, ${vertical} of the room`;
}


const AIRoomGeneratorPage: React.FC = () => {
    const [step, setStep] = useState<Step>(1);
    const [roomPrompt, setRoomPrompt] = useState<string>('A bright, modern Scandinavian living room with large windows, light hardwood floors, and high ceilings. Empty.');
    const [roomImage, setRoomImage] = useState<string | null>(null);
    const [finalImage, setFinalImage] = useState<string | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    
    const [placedFurniture, setPlacedFurniture] = useState<PlacedFurniture[]>([]);
    const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
    const canvasContainerRef = useRef<HTMLDivElement>(null);
    
    const [finalPrompt, setFinalPrompt] = useState<string>('Make the lighting soft and warm. Ensure realistic shadows.');
    const [videoPrompt, setVideoPrompt] = useState<string>('A slow cinematic panning shot of the room from left to right, showcasing the furniture arrangement.');

    const [loadingState, setLoadingState] = useState<{ room: boolean; scene: boolean; video: boolean; videoStatus: string }>({ room: false, scene: false, video: false, videoStatus: '' });
    const [error, setError] = useState<string | null>(null);
    const [hasApiKey, setHasApiKey] = useState(false);
    const { products, loading: productsLoading } = useProducts();

    useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
                setHasApiKey(await window.aistudio.hasSelectedApiKey());
            }
        };
        checkKey();
    }, []);

    const handleGenerateRoom = async () => {
        if (!roomPrompt) { setError("Please enter a description for the room."); return; }
        setError(null);
        setLoadingState(s => ({ ...s, room: true }));
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: roomPrompt,
                config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '16:9' },
            });
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            setRoomImage(`data:image/jpeg;base64,${base64ImageBytes}`);
            setStep(2);
        } catch (e: unknown) {
            console.error(e);
            setError("Failed to generate the room. Please try again.");
        } finally {
            setLoadingState(s => ({ ...s, room: false }));
        }
    };

    const handleGenerateScene = async () => {
        if (!roomImage || !canvasContainerRef.current) {
            setError("Cannot generate scene without a base room image.");
            return;
        }
        setError(null);
        setLoadingState(s => ({ ...s, scene: true }));

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            // 1. Get image data for the room and all products
            const roomImageBase64 = roomImage.split(',')[1];
            const productImagesData = await Promise.all(
                placedFurniture.map(async (furn) => {
                    const { base64, mimeType } = await imageUrlToBase64(furn.imageUrl);
                    return { base64, mimeType };
                })
            );

            // 2. Build a descriptive prompt for the interior designer AI
            const containerWidth = canvasContainerRef.current.clientWidth;
            const containerHeight = canvasContainerRef.current.clientHeight;

            const placementInstructions = placedFurniture.map((furn, index) => {
                const product = products.find(p => p.id === furn.productId);
                const description = getPlacementDescription(furn, containerWidth, containerHeight);
                return `- Place the '${product?.name || `item ${index + 1}`}' (image ${index + 2}) ${description}.`;
            }).join('\n');

            const fullPrompt = `You are a premium interior designer tasked with furnishing a room.
Image 1 is the empty room. The following images are the furniture pieces to use.
Generate a single, photorealistic image of the furnished room.
Arrange the furniture pieces as described below, using your expert design sense for a natural and aesthetically pleasing final composition.

Placement Instructions:
${placementInstructions}

Finally, render the complete scene with lighting and shadows that are consistent with the room's style.
Additional user request: "${finalPrompt}"`;
            
            // 3. Assemble all parts for the multi-modal request
            const parts = [
                { text: fullPrompt },
                { inlineData: { data: roomImageBase64, mimeType: 'image/jpeg' } },
                ...productImagesData.map(img => ({
                    inlineData: { data: img.base64, mimeType: img.mimeType }
                }))
            ];

            // 4. Call the AI model
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts },
                config: { responseModalities: [Modality.IMAGE] },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                setFinalImage(`data:image/png;base64,${imagePart.inlineData.data}`);
                setStep(4);
            } else {
                throw new Error("The AI model did not return a valid image. Please try a different combination of items.");
            }
        } catch (e: unknown) {
            console.error(e);
            let errorMessage = "Failed to generate the scene. Please try a different combination of items.";
            if (e instanceof Error) {
                errorMessage = e.message;
            }
            setError(errorMessage);
        } finally {
            setLoadingState(s => ({ ...s, scene: false }));
        }
    };
    
    const handleGenerateVideo = async () => {
        if (!finalImage) { setError("Please generate the final scene first."); return; }
        if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
            await window.aistudio.openSelectKey();
            setHasApiKey(true); return;
        }
        setError(null);
        setLoadingState(s => ({ ...s, video: true, videoStatus: 'Initializing...' }));
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const finalImageBase64 = finalImage.split(',')[1];
            let operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: videoPrompt,
                image: { imageBytes: finalImageBase64, mimeType: 'image/png' },
                config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
            });
            setLoadingState(s => ({ ...s, videoStatus: 'Processing... (may take minutes)' }));
            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await ai.operations.getVideosOperation({ operation: operation });
            }
            // FIX: The operation.error.message might not be a string. Coercing it to a string prevents a potential type error.
            if(operation.error) throw new Error(String((operation.error as any).message));
            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if(!downloadLink) throw new Error("Video URI not found.");
            setLoadingState(s => ({ ...s, videoStatus: 'Downloading...' }));
            const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
            if(!videoResponse.ok) throw new Error("Failed to download video file.");
            const videoBlob = await videoResponse.blob();
            setVideoUrl(URL.createObjectURL(videoBlob));
        } catch (e: unknown) {
            console.error(e);
            let errorMessage = "Failed to generate video.";
            if (e instanceof Error) {
                errorMessage = e.message;
                if (e.message.includes("Requested entity was not found")) {
                    errorMessage = "API Key error. Please re-select your key."; 
                    setHasApiKey(false);
                }
            }
            setError(errorMessage);
        } finally {
            setLoadingState(s => ({ ...s, video: false, videoStatus: '' }));
        }
    };

    const handleAddFurniture = (product: Product, position: { x: number; y: number }) => {
        const newFurniture: PlacedFurniture = {
            id: `furn-${Date.now()}`,
            productId: product.id,
            imageUrl: product.imageUrl,
            x: position.x - 75, // Center the drop
            y: position.y - 50,
            width: 150,
            height: 100,
            rotation: 0,
        };
        setPlacedFurniture(prev => [...prev, newFurniture]);
    };

    const handleUpdateFurniture = (updatedFurniture: PlacedFurniture) => {
        setPlacedFurniture(prev => prev.map(f => f.id === updatedFurniture.id ? updatedFurniture : f));
    };
    
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">AI Room Generator</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Follow the steps to create, furnish, and visualize your room.</p>
            </header>
            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                <Stepper currentStep={step} />
            </div>

            <div className="grid grid-cols-12 gap-6 min-h-[60vh]">
                <div className="col-span-12 lg:col-span-3 space-y-4">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 h-full">
                       {step === 1 && <div className="space-y-3">
                           <h3 className="font-semibold">Describe the empty room:</h3>
                           <textarea value={roomPrompt} onChange={e => setRoomPrompt(e.target.value)} rows={5} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md" />
                           <Button variant="primary" onClick={handleGenerateRoom} disabled={loadingState.room} className="w-full">
                               <SparklesIcon className="w-5 h-5 mr-2"/>{loadingState.room ? 'Generating...' : 'Generate Room'}
                           </Button>
                       </div>}
                       {step === 2 && <div className="space-y-3">
                            <h3 className="font-semibold">Place Furniture</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Drag furniture from the library on the right onto the room canvas. Click items to select, resize, and rotate.</p>
                             <Button variant="primary" onClick={() => { setStep(3); setSelectedFurnitureId(null); }} disabled={placedFurniture.length === 0} className="w-full">
                                Next: Render Scene <ChevronRightIcon className="w-4 h-4 ml-1"/>
                             </Button>
                       </div>}
                       {step === 3 && <div className="space-y-3">
                           <h3 className="font-semibold">Final Instructions:</h3>
                           <textarea value={finalPrompt} onChange={e => setFinalPrompt(e.target.value)} rows={5} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md" />
                           <Button variant="primary" onClick={handleGenerateScene} disabled={loadingState.scene} className="w-full">
                               <SparklesIcon className="w-5 h-5 mr-2"/>{loadingState.scene ? 'Rendering...' : 'Render Scene'}
                           </Button>
                       </div>}
                       {step === 4 && <div className="space-y-3">
                           <h3 className="font-semibold">Describe the video tour:</h3>
                            <textarea value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)} rows={5} className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md" />
                            {!hasApiKey && <p className="text-xs p-2 bg-yellow-100 dark:bg-yellow-900/50 rounded-md text-yellow-800 dark:text-yellow-200">Video generation requires selecting a Google AI Studio API key. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline">Learn more.</a></p>}
                            <Button variant="primary" onClick={handleGenerateVideo} disabled={loadingState.video} className="w-full">
                                <VideoIcon className="w-5 h-5 mr-2"/>{loadingState.video ? 'Generating...' : hasApiKey ? 'Generate Video' : 'Select Key & Generate'}
                            </Button>
                       </div>}
                       {error && <p className="mt-2 text-red-500 text-sm text-center">{error}</p>}
                    </div>
                </div>

                <div ref={canvasContainerRef} className="col-span-12 lg:col-span-6 bg-gray-100 dark:bg-black/20 border border-gray-200 dark:border-gray-800 rounded-xl p-2 flex items-center justify-center relative aspect-video">
                    {(() => {
                        const isLoading = loadingState.room || loadingState.scene || loadingState.video;
                        
                        if (isLoading) return <div className="text-center">
                            <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <p className="mt-2 text-gray-500 dark:text-gray-400">{loadingState.videoStatus || 'Generating...'}</p>
                        </div>;

                        if (step === 4 && videoUrl) return <video src={videoUrl} controls autoPlay loop className="w-full h-full rounded-lg object-contain"></video>;
                        if (step === 4 && finalImage) return <img src={finalImage} alt="Final scene" className="w-full h-full object-contain rounded-lg"/>;
                        
                        if (step >= 2 && roomImage) return (
                            <InteractiveRoomCanvas
                                backgroundImage={roomImage}
                                placedFurniture={placedFurniture}
                                onAddFurniture={handleAddFurniture}
                                onUpdateFurniture={handleUpdateFurniture}
                                selectedId={selectedFurnitureId}
                                onSelectId={setSelectedFurnitureId}
                                isInteractive={step === 2}
                            />
                        );

                        return <div className="text-center text-gray-500 dark:text-gray-400 p-4">
                            <SparklesIcon className="w-12 h-12 mx-auto mb-2 opacity-50"/>
                            <h3 className="font-semibold">Your generated room will appear here</h3>
                        </div>
                    })()}
                </div>

                <div className="col-span-12 lg:col-span-3">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 h-full">
                        <h3 className="font-semibold mb-2">
                           {step === 2 ? 'Asset Library' : `Layout (${placedFurniture.length})`}
                        </h3>
                        {step === 2 ? <ObjectLibrary products={products} loading={productsLoading} /> : 
                            <div className="space-y-2 h-[calc(100%-2rem)] overflow-y-auto pr-2 -mr-2">
                                {placedFurniture.map(p => (
                                    <div key={p.id} className={`flex items-center gap-3 p-2 rounded-lg border bg-gray-50 dark:bg-gray-800/50 border-transparent`}>
                                        <img src={p.imageUrl} className="w-12 h-12 rounded-md object-cover flex-shrink-0" alt="furniture piece"/>
                                        <p className="flex-grow text-sm font-medium">Item {p.productId}</p>
                                    </div>
                                ))}
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIRoomGeneratorPage;