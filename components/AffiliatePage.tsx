import React, { useState, useMemo } from 'react';
import Button from './Button';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { allProjects } from '../data/projectData';
import { Project } from '../types';
import { PlusIcon, GripVerticalIcon, Trash2Icon, ImageIcon, PortfolioIcon } from './icons';


// Helper function to reorder a list
const reorder = (list: any[], startIndex: number, endIndex: number): any[] => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
};


const PortfolioBuilder: React.FC<{ onBack: () => void; userInfo: { name: string } }> = ({ onBack, userInfo }) => {
    // For now, we'll manage portfolio state locally. In a real app, this would come from a backend.
    const [showcasedProjects, setShowcasedProjects] = useState<Project[]>(allProjects.slice(0, 4));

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
        const reorderedItems = reorder(showcasedProjects, result.source.index, result.destination.index);
        setShowcasedProjects(reorderedItems as Project[]);
    };
    
    const handleSaveChanges = () => {
        // In a real application, this would send `showcasedProjects` to a backend.
        console.log("Portfolio saved:", showcasedProjects.map(p => p.name));
        alert("Portfolio saved successfully! (Check the browser console for data)");
    }

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                 <div>
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Portfolio Builder</h1>
                    <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Curate and showcase your best work to the world.</p>
                </div>
                <div className="flex items-center gap-3">
                     <Button variant="secondary" onClick={onBack}>Back to Profile</Button>
                     <Button variant="primary" onClick={handleSaveChanges}>Save Changes</Button>
                </div>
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
            
            {/* Public Link and Settings */}
            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                 <h3 className="text-xl font-semibold">Publish & Share</h3>
                 <div className="mt-4 flex flex-col md:flex-row items-center gap-4">
                    <input type="text" value={`bentstudio.com/portfolio/${userInfo.name.toLowerCase().replace(' ', '-')}`} disabled className="w-full flex-grow p-2.5 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg font-mono text-sm" />
                    <Button variant="secondary">Copy Link</Button>
                 </div>
                 <div className="mt-4">
                    <ToggleSwitch label="Enable Lead Collection Form" description="Allow visitors to contact you through your portfolio." name="leads" checked={true} onChange={() => {}} />
                 </div>
            </div>
        </div>
    );
}

const ProfilePage: React.FC = () => {

    const [isBuildingPortfolio, setIsBuildingPortfolio] = useState(false);
    const [userInfo, setUserInfo] = useState({
        name: 'Alex Thompson',
        email: 'alex.thompson@bentstudio.com',
        role: 'Lead Designer',
        avatar: 'https://i.pravatar.cc/150?u=alexthompson'
    });

    const [notifications, setNotifications] = useState({
        email: true,
        push: false,
        newsletter: true
    });

    const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUserInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setNotifications(prev => ({ ...prev, [name]: checked }));
    }
    
    if(isBuildingPortfolio) {
        // FIX: Pass userInfo to the PortfolioBuilder component.
        return <PortfolioBuilder onBack={() => setIsBuildingPortfolio(false)} userInfo={userInfo} />
    }

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Profile & Settings</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Manage your account details and preferences.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left side: Profile Card */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center sticky top-24">
                        <img src={userInfo.avatar} alt="User avatar" className="w-24 h-24 rounded-full mx-auto mb-4 ring-4 ring-indigo-500/30" />
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{userInfo.name}</h2>
                        <p className="text-indigo-500 dark:text-indigo-400">{userInfo.role}</p>
                        <Button variant="secondary" className="mt-6 w-full text-sm">Change Picture</Button>
                    </div>
                </div>

                {/* Right side: Settings forms */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Personal Information */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                             <h3 className="text-xl font-semibold">Personal Information</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <InputField label="Full Name" name="name" value={userInfo.name} onChange={handleInfoChange} />
                            <InputField label="Email Address" name="email" type="email" value={userInfo.email} onChange={handleInfoChange} />
                        </div>
                        <div className="p-6 bg-gray-50 dark:bg-gray-900/70 rounded-b-xl text-right">
                            <Button variant="primary">Save Changes</Button>
                        </div>
                    </div>
                    
                     {/* Online Portfolio */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
                            <PortfolioIcon className="w-6 h-6" />
                            <h3 className="text-xl font-semibold">Online Portfolio</h3>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-600 dark:text-gray-300 mb-4">Showcase your work and collect leads from our community with a public portfolio page.</p>
                             <Button variant="primary" onClick={() => setIsBuildingPortfolio(true)}>Manage Portfolio</Button>
                        </div>
                    </div>

                    {/* Notifications */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                             <h3 className="text-xl font-semibold">Notifications</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <ToggleSwitch label="Email Notifications" description="Get notified about project updates via email." name="email" checked={notifications.email} onChange={handleNotificationChange} />
                            <ToggleSwitch label="Push Notifications" description="Receive push notifications for important alerts." name="push" checked={notifications.push} onChange={handleNotificationChange} />
                            <ToggleSwitch label="Monthly Newsletter" description="Subscribe to our monthly newsletter." name="newsletter" checked={notifications.newsletter} onChange={handleNotificationChange} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, name, type = 'text', ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <input
            id={name}
            name={name}
            type={type}
            className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            {...props}
        />
    </div>
);

const ToggleSwitch: React.FC<{ label: string; description: string; name: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ label, description, name, checked, onChange }) => (
    <div className="flex items-center justify-between">
        <div>
            <p className="font-medium text-gray-800 dark:text-gray-200">{label}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <label htmlFor={name} className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id={name} name={name} className="sr-only peer" checked={checked} onChange={onChange} />
            <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
        </label>
    </div>
);

export default ProfilePage;