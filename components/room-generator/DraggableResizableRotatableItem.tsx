import React, { useRef, useEffect } from 'react';
import { PlacedFurniture } from '../AIRoomGeneratorPage';

interface DraggableItemProps {
    item: PlacedFurniture;
    isSelected: boolean;
    onSelect: (id: string | null) => void;
    onUpdate: (item: PlacedFurniture) => void;
    containerRef: React.RefObject<HTMLDivElement>;
}

const DraggableResizableRotatableItem: React.FC<DraggableItemProps> = ({ item, isSelected, onSelect, onUpdate, containerRef }) => {
    const itemRef = useRef<HTMLDivElement>(null);

    const handleInteractionStart = (
        e: React.MouseEvent,
        action: 'drag' | 'resize' | 'rotate',
        cursor?: string
    ) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect(item.id);

        const startX = e.clientX;
        const startY = e.clientY;
        const startItem = { ...item };
        const itemRect = itemRef.current!.getBoundingClientRect();
        const itemCenterX = itemRect.left + itemRect.width / 2;
        const itemCenterY = itemRect.top + itemRect.height / 2;

        const startRotateRad = Math.atan2(startY - itemCenterY, startX - itemCenterX);
        const startRotateDeg = startItem.rotation;
        
        if (cursor) document.body.style.cursor = cursor;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;

            if (action === 'drag') {
                onUpdate({ ...startItem, x: startItem.x + dx, y: startItem.y + dy });
            } else if (action === 'rotate') {
                const currentRad = Math.atan2(moveEvent.clientY - itemCenterY, moveEvent.clientX - itemCenterX);
                const deltaRad = currentRad - startRotateRad;
                const deltaDeg = deltaRad * (180 / Math.PI);
                onUpdate({ ...startItem, rotation: (startRotateDeg + deltaDeg) % 360 });
            } else if (action === 'resize') {
                // Simplified resize - more complex math needed for rotated resize
                const newWidth = Math.max(50, startItem.width + dx);
                const newHeight = Math.max(50, startItem.height + dy);
                 onUpdate({ ...startItem, width: newWidth, height: newHeight });
            }
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'default';
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <div
            ref={itemRef}
            style={{
                position: 'absolute',
                left: item.x,
                top: item.y,
                width: item.width,
                height: item.height,
                transform: `rotate(${item.rotation}deg)`,
                cursor: 'grab',
            }}
            onMouseDown={(e) => handleInteractionStart(e, 'drag')}
        >
            <img src={item.imageUrl} alt="furniture" className="w-full h-full object-contain pointer-events-none" />
            
            {isSelected && (
                <>
                    {/* Bounding box */}
                    <div className="absolute inset-0 border-2 border-indigo-500 pointer-events-none"></div>

                    {/* Rotate Handle */}
                    <div
                        className="absolute -top-6 left-1/2 -translate-x-1/2 w-4 h-4 bg-indigo-500 rounded-full cursor-alias"
                        onMouseDown={(e) => handleInteractionStart(e, 'rotate', 'alias')}
                    />
                    <div className="absolute -top-3 left-1/2 w-px h-3 bg-indigo-500 pointer-events-none"></div>

                    {/* Resize Handle (simplified) */}
                     <div
                        className="absolute -bottom-1 -right-1 w-3 h-3 bg-white border-2 border-indigo-500 rounded-full cursor-nwse-resize"
                        onMouseDown={(e) => handleInteractionStart(e, 'resize', 'nwse-resize')}
                    />
                </>
            )}
        </div>
    );
};

export default DraggableResizableRotatableItem;
