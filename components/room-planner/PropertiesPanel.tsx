import React from 'react';
import { CanvasObject } from '../RoomPlannerPage';

interface PropertiesPanelProps {
    selectedObject: CanvasObject | null;
    onUpdate: (object: CanvasObject) => void;
}

const NumberInput: React.FC<{ label: string; value: number; onChange: (value: number) => void; suffix?: string }> = ({ label, value, onChange, suffix }) => (
    <div>
        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">{label}</label>
        <div className="relative mt-1">
            <input
                type="number"
                value={value.toFixed(0)}
                onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
                className="w-full p-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-indigo-500"
            />
            {suffix && <span className="absolute inset-y-0 right-3 flex items-center text-gray-500 text-sm">{suffix}</span>}
        </div>
    </div>
);


export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ selectedObject, onUpdate }) => {
    
    const handleUpdate = (field: string, value: number) => {
        if (selectedObject) {
            onUpdate({ ...selectedObject, [field]: value });
        }
    };
    
    return (
        <div className="p-4 h-full overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Properties</h3>
            {selectedObject ? (
                <div className="space-y-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        ID: <span className="font-mono text-xs">{selectedObject.id}</span>
                    </p>
                    {'x' in selectedObject && (
                        <>
                            <h4 className="font-semibold pt-2 border-t dark:border-gray-700">Position</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <NumberInput label="X" value={selectedObject.x} onChange={v => handleUpdate('x', v)} suffix="px" />
                                <NumberInput label="Y" value={selectedObject.y} onChange={v => handleUpdate('y', v)} suffix="px" />
                            </div>
                            <h4 className="font-semibold pt-2 border-t dark:border-gray-700">Size</h4>
                             <div className="grid grid-cols-2 gap-2">
                                <NumberInput label="Width" value={selectedObject.width} onChange={v => handleUpdate('width', v)} suffix="cm" />
                                <NumberInput label="Height" value={selectedObject.height} onChange={v => handleUpdate('height', v)} suffix="cm" />
                            </div>
                             <h4 className="font-semibold pt-2 border-t dark:border-gray-700">Rotation</h4>
                             <NumberInput label="Angle" value={selectedObject.rotation} onChange={v => handleUpdate('rotation', v)} suffix="°" />
                        </>
                    )}
                     {'x1' in selectedObject && (
                         <>
                            <h4 className="font-semibold pt-2 border-t dark:border-gray-700">Dimensions</h4>
                             <p className="text-sm text-gray-600 dark:text-gray-300">Wall properties editing coming soon.</p>
                         </>
                    )}
                </div>
            ) : (
                <div className="text-center text-gray-500 dark:text-gray-400 mt-10">
                    <p>Select an object on the canvas to see its properties.</p>
                </div>
            )}
        </div>
    );
};
