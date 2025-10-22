import React, { useState, useCallback, useEffect } from 'react';
import { Project } from '../../types';
import { UploadIcon, RoomPlannerIcon, ChevronRightIcon, ArrowLeftIcon } from '../icons';
import AIPlanEnhancer from './AIPlanEnhancer';
import { supabase } from '../../lib/supabaseClient';

// Imports from RoomPlannerPage to embed the tool directly
import { Toolbar, Tool } from '../room-planner/Toolbar';
import { ObjectLibrary } from '../room-planner/ObjectLibrary';
import { RoomCanvas } from '../room-planner/RoomCanvas';
import { PropertiesPanel } from '../room-planner/PropertiesPanel';
import { Wall, Furniture, CanvasObject } from '../../types';

interface Project2DLayoutProps {
    project: Project;
}

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string; onClick: () => void; }> = ({ icon, title, description, onClick }) => (
    <button
        onClick={onClick}
        className="group relative w-full h-full flex flex-col bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-left backdrop-blur-sm transition-all duration-300 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-black hover:shadow-2xl hover:shadow-indigo-500/10"
    >
        <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg w-fit text-indigo-500 dark:text-indigo-400">
            {icon}
        </div>
        <div className="flex-grow">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <div className="mt-4 flex items-center justify-end text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Get Started
            <ChevronRightIcon className="w-4 h-4 ml-1 transform transition-transform duration-300 group-hover:translate-x-1" />
        </div>
    </button>
);

const Project2DLayout: React.FC<Project2DLayoutProps> = ({ project }) => {
    type View = 'options' | 'planner' | 'ai-enhancer';
    const [view, setView] = useState<View>('options');
    
    // State for the Room Planner
    const [tool, setTool] = useState<Tool>('select');
    const [walls, setWalls] = useState<Wall[]>([]);
    const [furniture, setFurniture] = useState<Furniture[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingLayout, setIsLoadingLayout] = useState(false);

    useEffect(() => {
        const fetchLayout = async () => {
            if (view !== 'planner') return;
            setIsLoadingLayout(true);
            const { data, error } = await supabase
                .from('project_layouts')
                .select('layout_data')
                .eq('project_id', project.id)
                .maybeSingle();

            if (error) {
                console.error("Error fetching layout:", error);
                alert("Failed to load layout. Ensure 'project_layouts' table exists with RLS policies.");
            } else if (data && data.layout_data) {
                setWalls(data.layout_data.walls || []);
                setFurniture(data.layout_data.furniture || []);
            }
            setIsLoadingLayout(false);
        };
        fetchLayout();
    }, [view, project.id]);

    const handleSaveLayout = async () => {
        setIsSaving(true);
        const layout_data = { walls, furniture };
        const { error } = await supabase
            .from('project_layouts')
            .upsert({ project_id: project.id, layout_data }, { onConflict: 'project_id' });

        if (error) {
            console.error("Error saving layout:", error);
            alert("Failed to save layout. Ensure 'project_layouts' table has a unique constraint on 'project_id' and RLS policies allow upserts.");
        } else {
            // Can add a success toast here
        }
        setIsSaving(false);
    };

    const handleAddWall = (wall: Wall) => setWalls(prev => [...prev, wall]);
    const handleAddFurniture = (item: Furniture) => setFurniture(prev => [...prev, item]);
    const handleUpdateObject = useCallback((updatedObject: CanvasObject) => {
        if ('x1' in updatedObject) { setWalls(prev => prev.map(w => w.id === updatedObject.id ? updatedObject : w)); }
        else { setFurniture(prev => prev.map(f => f.id === updatedObject.id ? updatedObject : f)); }
    }, []);
    const handleClear = () => {
        setWalls([]);
        setFurniture([]);
        setSelectedId(null);
    };
    const allObjects = [...walls, ...furniture];
    const selectedObject = allObjects.find(obj => obj.id === selectedId) || null;

    if (view === 'planner') {
        return (
            <div className="h-[calc(100vh-12rem)] flex flex-col -mx-8 -my-8">
                <header className="px-8 pt-4 pb-2 flex-shrink-0">
                    <button onClick={() => setView('options')} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4">
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to Layout Options
                    </button>
                </header>
                <div className="flex-grow flex flex-col bg-white dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800 p-2">
                    <Toolbar activeTool={tool} onToolSelect={setTool} onClear={handleClear} onSave={handleSaveLayout} isSaving={isSaving} />
                    <div className="flex-grow grid grid-cols-12 gap-2 h-full">
                        <div className="col-span-2 bg-gray-50 dark:bg-gray-900 rounded-lg"><ObjectLibrary onAddFurniture={handleAddFurniture} /></div>
                        <div className="col-span-8 bg-gray-100 dark:bg-black/20 rounded-lg overflow-hidden">
                            {isLoadingLayout ? (
                                <div className="flex items-center justify-center h-full text-gray-500">Loading layout...</div>
                            ) : (
                                <RoomCanvas tool={tool} walls={walls} furniture={furniture} onAddWall={handleAddWall} onUpdateObject={handleUpdateObject} selectedId={selectedId} onSelectId={setSelectedId} />
                            )}
                        </div>
                        <div className="col-span-2 bg-gray-50 dark:bg-gray-900 rounded-lg"><PropertiesPanel selectedObject={selectedObject} onUpdate={handleUpdateObject} /></div>
                    </div>
                </div>
            </div>
        );
    }
    
    if (view === 'ai-enhancer') {
        return <AIPlanEnhancer onBack={() => setView('options')} />;
    }

    // Default 'options' view
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">2D Layout Tools</h2>
            <p className="text-gray-500 dark:text-gray-400">Choose how you'd like to create or import your floor plan.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FeatureCard 
                    icon={<RoomPlannerIcon className="w-8 h-8" />}
                    title="Start from Scratch"
                    description="Use our intuitive 2D room planner to draw walls and place furniture."
                    onClick={() => setView('planner')}
                />
                 <FeatureCard 
                    icon={<UploadIcon className="w-8 h-8" />}
                    title="Upload & Enhance with AI"
                    description="Upload an existing floor plan image and let our AI convert it into an editable layout."
                    onClick={() => setView('ai-enhancer')}
                />
            </div>
        </div>
    );
};

export default Project2DLayout;