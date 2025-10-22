import React from 'react';
import { MousePointerIcon, WallIcon, DoorIcon, WindowIcon, Trash2Icon } from '../icons';

export type Tool = 'select' | 'wall' | 'door' | 'window';

interface ToolButtonProps {
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        title={label}
        className={`p-3 rounded-lg transition-colors ${isActive ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
    >
        {icon}
    </button>
);

interface ToolbarProps {
    activeTool: Tool;
    onToolSelect: (tool: Tool) => void;
    onClear: () => void;
    onSave?: () => void;
    isSaving?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onToolSelect, onClear, onSave, isSaving }) => {
    const tools: { id: Tool; icon: React.ReactNode; label: string }[] = [
        { id: 'select', icon: <MousePointerIcon className="w-5 h-5" />, label: 'Select & Move' },
        { id: 'wall', icon: <WallIcon className="w-5 h-5" />, label: 'Draw Wall' },
        // { id: 'door', icon: <DoorIcon className="w-5 h-5" />, label: 'Add Door' },
        // { id: 'window', icon: <WindowIcon className="w-5 h-5" />, label: 'Add Window' },
    ];
    
    return (
        <div className="flex items-center justify-between p-2 bg-gray-100 dark:bg-gray-900 rounded-t-lg">
            <div className="flex items-center gap-2">
                {tools.map(tool => (
                    <ToolButton
                        key={tool.id}
                        icon={tool.icon}
                        label={tool.label}
                        isActive={activeTool === tool.id}
                        onClick={() => onToolSelect(tool.id)}
                    />
                ))}
            </div>
            <div className="flex items-center gap-2">
                {onSave && (
                    <button
                        onClick={onSave}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400"
                    >
                        {isSaving ? 'Saving...' : 'Save Layout'}
                    </button>
                )}
                <button 
                    onClick={onClear} 
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-100 dark:bg-red-900/50 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900"
                >
                    <Trash2Icon className="w-4 h-4" />
                    Clear Canvas
                </button>
            </div>
        </div>
    );
};
