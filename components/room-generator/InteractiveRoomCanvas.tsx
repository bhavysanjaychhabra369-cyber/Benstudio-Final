import React, { useRef } from 'react';
import { PlacedFurniture } from '../AIRoomGeneratorPage';
// FIX: Product type should be imported from types.ts, not from productData.ts.
import { Product } from '../../types';
import DraggableResizableRotatableItem from './DraggableResizableRotatableItem';

interface InteractiveRoomCanvasProps {
    backgroundImage: string;
    placedFurniture: PlacedFurniture[];
    onAddFurniture: (product: Product, position: { x: number; y: number }) => void;
    onUpdateFurniture: (item: PlacedFurniture) => void;
    selectedId: string | null;
    onSelectId: (id: string | null) => void;
    isInteractive: boolean;
}

const InteractiveRoomCanvas: React.FC<InteractiveRoomCanvasProps> = ({
    backgroundImage,
    placedFurniture,
    onAddFurniture,
    onUpdateFurniture,
    selectedId,
    onSelectId,
    isInteractive,
}) => {
    const canvasRef = useRef<HTMLDivElement>(null);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        if (!isInteractive || !canvasRef.current) return;
        
        try {
            const product = JSON.parse(e.dataTransfer.getData('application/json')) as Product;
            const canvasRect = canvasRef.current.getBoundingClientRect();
            const x = e.clientX - canvasRect.left;
            const y = e.clientY - canvasRect.top;
            onAddFurniture(product, { x, y });
        } catch (error) {
            console.error("Failed to parse dropped data", error);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    return (
        <div
            ref={canvasRef}
            className="w-full h-full relative overflow-hidden bg-cover bg-center rounded-lg"
            style={{ backgroundImage: `url(${backgroundImage})` }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={(e) => {
                if (e.target === canvasRef.current) {
                    onSelectId(null);
                }
            }}
        >
            {placedFurniture.map(item => (
                <DraggableResizableRotatableItem
                    key={item.id}
                    item={item}
                    isSelected={isInteractive && selectedId === item.id}
                    onSelect={isInteractive ? onSelectId : () => {}}
                    onUpdate={isInteractive ? onUpdateFurniture : () => {}}
                    containerRef={canvasRef}
                />
            ))}
        </div>
    );
};

export default InteractiveRoomCanvas;
