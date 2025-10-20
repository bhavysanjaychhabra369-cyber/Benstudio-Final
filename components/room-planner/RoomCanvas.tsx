import React, { useState, useRef, useMemo } from 'react';
import { Wall, Furniture, CanvasObject } from '../RoomPlannerPage';

interface RoomCanvasProps {
    tool: 'select' | 'wall' | 'door' | 'window';
    walls: Wall[];
    furniture: Furniture[];
    onAddWall: (wall: Wall) => void;
    onUpdateObject: (object: CanvasObject) => void;
    selectedId: string | null;
    onSelectId: (id: string | null) => void;
}

const WALL_THICKNESS = 6;

export const RoomCanvas: React.FC<RoomCanvasProps> = ({ tool, walls, furniture, onAddWall, onUpdateObject, selectedId, onSelectId }) => {
    const [drawingWall, setDrawingWall] = useState<Wall | null>(null);
    const [dragInfo, setDragInfo] = useState<{ id: string, offsetX: number, offsetY: number } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const getSVGPoint = (e: React.MouseEvent): { x: number, y: number } => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const pt = svgRef.current.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const screenCTM = svgRef.current.getScreenCTM();
        if (screenCTM) {
            const invertedCTM = screenCTM.inverse();
            return pt.matrixTransform(invertedCTM);
        }
        return { x: 0, y: 0 };
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        const coords = getSVGPoint(e);
        if (tool === 'wall') {
            setDrawingWall({ id: `wall-${Date.now()}`, x1: coords.x, y1: coords.y, x2: coords.x, y2: coords.y });
        } else {
            // Deselect if clicking on canvas background
            if (e.target === svgRef.current) {
                onSelectId(null);
            }
        }
    };
    
    const handleMouseMove = (e: React.MouseEvent) => {
        const coords = getSVGPoint(e);
        if (drawingWall) {
            setDrawingWall(prev => prev ? { ...prev, x2: coords.x, y2: coords.y } : null);
        }
        if (dragInfo) {
            const draggedObject = furniture.find(f => f.id === dragInfo.id);
            if(draggedObject){
                onUpdateObject({
                    ...draggedObject,
                    x: coords.x - dragInfo.offsetX,
                    y: coords.y - dragInfo.offsetY
                });
            }
        }
    };
    
    const handleMouseUp = () => {
        if (drawingWall && (drawingWall.x1 !== drawingWall.x2 || drawingWall.y1 !== drawingWall.y2)) {
            onAddWall(drawingWall);
        }
        setDrawingWall(null);
        setDragInfo(null);
    };

    const handleObjectMouseDown = (e: React.MouseEvent, obj: CanvasObject) => {
        e.stopPropagation();
        onSelectId(obj.id);
        if (tool === 'select' && 'x' in obj) { // Check if it's furniture
            const coords = getSVGPoint(e);
            setDragInfo({ id: obj.id, offsetX: coords.x - obj.x, offsetY: coords.y - obj.y });
        }
    };

    const renderGrid = useMemo(() => {
        return (
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" className="stroke-gray-200 dark:stroke-gray-800" strokeWidth="1"/>
            </pattern>
        );
    }, []);

    const getWallLength = (wall: Wall) => {
        const dx = wall.x2 - wall.x1;
        const dy = wall.y2 - wall.y1;
        return Math.sqrt(dx * dx + dy * dy);
    };

    return (
        <svg
            ref={svgRef}
            className="w-full h-full cursor-crosshair bg-white dark:bg-gray-900"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <defs>{renderGrid}</defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {/* Render Walls */}
            {walls.map(wall => (
                <g key={wall.id} onClick={(e) => handleObjectMouseDown(e, wall)}>
                    <line
                        x1={wall.x1} y1={wall.y1}
                        x2={wall.x2} y2={wall.y2}
                        className={`stroke-gray-800 dark:stroke-gray-200 ${selectedId === wall.id ? 'stroke-indigo-500' : ''}`}
                        strokeWidth={WALL_THICKNESS}
                        strokeLinecap="round"
                    />
                </g>
            ))}
            
             {/* Render Furniture */}
            {furniture.map(item => (
                <g key={item.id} 
                   transform={`translate(${item.x}, ${item.y}) rotate(${item.rotation})`} 
                   onMouseDown={(e) => handleObjectMouseDown(e, item)}
                   className="cursor-move"
                >
                    <rect
                        x={0}
                        y={0}
                        width={item.width}
                        height={item.height}
                        className={`fill-indigo-500/50 dark:fill-indigo-500/30 stroke-indigo-600 dark:stroke-indigo-400`}
                        strokeWidth="2"
                        rx="2"
                    />
                    {selectedId === item.id && (
                        <rect x={-4} y={-4} width={item.width + 8} height={item.height + 8} className="fill-none stroke-indigo-500" strokeWidth="1" strokeDasharray="3 3"/>
                    )}
                </g>
            ))}

            {/* Render drawing wall */}
            {drawingWall && (
                <g>
                    <line
                        x1={drawingWall.x1} y1={drawingWall.y1}
                        x2={drawingWall.x2} y2={drawingWall.y2}
                        className="stroke-indigo-500"
                        strokeWidth={WALL_THICKNESS}
                        strokeLinecap="round"
                    />
                     <text
                        x={(drawingWall.x1 + drawingWall.x2) / 2 + 10}
                        y={(drawingWall.y1 + drawingWall.y2) / 2 - 10}
                        className="fill-gray-800 dark:fill-gray-200 text-xs font-mono"
                     >
                        {(getWallLength(drawingWall) / 10).toFixed(1)}m
                     </text>
                </g>
            )}
        </svg>
    );
};
