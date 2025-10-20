import React, { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { allProjects } from '../data/projectData';
import { Project } from '../types';
import Button from './Button';
import { PlusIcon, GripVerticalIcon, Trash2Icon, ImageIcon } from './icons';

// Helper function to reorder a list
const reorder = (list: any[], startIndex: number, endIndex: number): any[] => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
};


const PortfolioPage: React.FC = () => {
    // Initialize with the first 3 projects as default showcased projects
    const [showcasedProjects, setShowcasedProjects] = useState<Project[]>(allProjects.slice(0, 3));

    const availableProjects = useMemo(() => {
        const showcasedIds = new Set(showcasedProjects.map(p => p.name));
        return allProjects.filter(p => !showcasedIds.has(p.name));
    }, [showcasedProjects]);

    const handleAddProject = (project: Project) => {
        setShowcasedProjects(prev => [...prev, project]);
    };

    const handleRemoveProject = (projectToRemove: Project) => {
        setShowcasedProjects(prev => prev.filter(p => p.name !== projectToRemove.name));
    };

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) {
            return;
        }

        const reorderedItems = reorder(
            showcasedProjects,
            result.source.index,
            result.destination.index
        );

        setShowcasedProjects(reorderedItems as Project[]);
    };

    const handleSaveChanges = () => {
        console.log("Saving portfolio changes:", showcasedProjects);
        // Here you would typically make an API call to save the data
        alert("Portfolio saved successfully! (Check console for data)");
    }

    return (
        <div className="animate-fade-in opacity-0 space-y-8" style={{ animationFillMode: 'forwards' }}>
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                 <div>
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Portfolio Builder</h1>
                    <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Drag and drop to curate and showcase your best work.</p>
                </div>
                <Button variant="primary" onClick={handleSaveChanges}>
                    Save Changes
                </Button>
            </header>
            
            <DragDropContext onDragEnd={onDragEnd}>
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    {/* Available Projects Column */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-4">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Available Projects</h2>
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                             {availableProjects.length > 0 ? availableProjects.map(project => (
                                <div key={project.name} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-800 dark:text-gray-200">{project.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{project.client}</p>
                                    </div>
                                    <button
                                        onClick={() => handleAddProject(project)}
                                        className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-full transition-colors"
                                        aria-label={`Add ${project.name} to portfolio`}
                                    >
                                        <PlusIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            )) : (
                                <p className="text-center py-8 text-gray-500 dark:text-gray-400">All projects have been added.</p>
                            )}
                        </div>
                    </div>

                    {/* Showcased Projects Column */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-4">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Showcased Projects</h2>
                        <Droppable droppableId="showcasedProjects">
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="space-y-3 min-h-[100px]"
                                >
                                    {showcasedProjects.length > 0 ? showcasedProjects.map((project, index) => (
                                        <Draggable key={project.name} draggableId={project.name} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className={`bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg flex items-center justify-between transition-shadow ${snapshot.isDragging ? 'shadow-2xl scale-105' : 'shadow-sm'}`}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-gray-400 dark:text-gray-500 cursor-grab">
                                                            <GripVerticalIcon className="w-5 h-5"/>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-800 dark:text-gray-200">{project.name}</p>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">{project.client}</p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveProject(project)}
                                                        className="p-2 text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition-colors"
                                                        aria-label={`Remove ${project.name} from portfolio`}
                                                    >
                                                        <Trash2Icon className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            )}
                                        </Draggable>
                                    )) : (
                                         <div className="text-center py-16 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
                                            <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                            <p>Drag projects here or use the add button</p>
                                            <p className="text-sm">to build your portfolio.</p>
                                        </div>
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>
                 </div>
            </DragDropContext>
        </div>
    );
};

export default PortfolioPage;