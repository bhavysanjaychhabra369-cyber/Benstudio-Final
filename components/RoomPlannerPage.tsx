import React, { useState, useCallback } from 'react';
import { Toolbar, Tool } from './room-planner/Toolbar';
import { ObjectLibrary, FurnitureItem } from './room-planner/ObjectLibrary';
import { RoomCanvas } from './room-planner/RoomCanvas';
import { PropertiesPanel } from './room-planner/PropertiesPanel';

export type Wall = {
    id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
};

export type Furniture = {
    id: string;
    type: 'sofa' | 'table' | 'chair' | 'bed';
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
};

export type CanvasObject = Wall | Furniture;

const RoomPlannerPage: React.FC = () => {
    const [tool, setTool] = useState<Tool>('select');
    const [walls, setWalls] = useState<Wall[]>([]);
    const [furniture, setFurniture] = useState<Furniture[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const handleAddWall = (wall: Wall) => {
        setWalls(prev => [...prev, wall]);
    };

    const handleAddFurniture = (item: Furniture) => {
        setFurniture(prev => [...prev, item]);
    };
    
    const handleUpdateObject = useCallback((updatedObject: CanvasObject) => {
        if ('x1' in updatedObject) { // It's a Wall
             setWalls(prev => prev.map(w => w.id === updatedObject.id ? updatedObject : w));
        } else { // It's Furniture
            setFurniture(prev => prev.map(f => f.id === updatedObject.id ? updatedObject : f));
        }
    }, []);

    const handleClear = () => {
        setWalls([]);
        setFurniture([]);
        setSelectedId(null);
    };

    const allObjects = [...walls, ...furniture];
    const selectedObject = allObjects.find(obj => obj.id === selectedId) || null;

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col">
             <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Room Planner</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Design your space with our 2D layout tool.</p>
            </header>
            <div className="flex-grow flex flex-col bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-2">
                <Toolbar activeTool={tool} onToolSelect={setTool} onClear={handleClear} />
                <div className="flex-grow grid grid-cols-12 gap-2 h-full">
                    <div className="col-span-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <ObjectLibrary onAddFurniture={handleAddFurniture} />
                    </div>
                    <div className="col-span-8 bg-gray-100 dark:bg-black/20 rounded-lg overflow-hidden">
                        <RoomCanvas
                            tool={tool}
                            walls={walls}
                            furniture={furniture}
                            onAddWall={handleAddWall}
                            onUpdateObject={handleUpdateObject}
                            selectedId={selectedId}
                            onSelectId={setSelectedId}
                        />
                    </div>
                    <div className="col-span-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                       <PropertiesPanel selectedObject={selectedObject} onUpdate={handleUpdateObject} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomPlannerPage;