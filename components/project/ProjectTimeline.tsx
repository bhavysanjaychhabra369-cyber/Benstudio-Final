import React, { useState, useMemo } from 'react';
import { CheckIcon, PlusIcon } from '../icons';
import Button from '../Button';

interface TimelineEvent {
    id: number;
    title: string;
    date: string;
    description: string;
    status: 'completed' | 'in-progress' | 'upcoming';
}

const initialTimelineData: TimelineEvent[] = [
    {
        id: 1,
        title: 'Project Kick-off & Client Briefing',
        date: '2024-06-15',
        description: 'Initial meeting to define project scope, goals, and client expectations.',
        status: 'completed',
    },
    {
        id: 2,
        title: 'Concept Development & Moodboard',
        date: '2024-06-30',
        description: 'Creating initial design concepts and a visual moodboard for client approval.',
        status: 'completed',
    },
    {
        id: 3,
        title: 'Design Finalization & 3D Renders',
        date: '2024-07-12',
        description: 'Finalizing the design based on feedback and producing detailed 3D renderings.',
        status: 'in-progress',
    },
    {
        id: 4,
        title: 'Procurement & Ordering',
        date: '2024-07-20',
        description: 'Sourcing and ordering all furniture, lighting, and decor items.',
        status: 'upcoming',
    },
    {
        id: 5,
        title: 'Logistics & Delivery',
        date: '2024-08-15',
        description: 'Coordinating the delivery of all items to the project site.',
        status: 'upcoming',
    },
    {
        id: 6,
        title: 'Installation & Staging',
        date: '2024-08-25',
        description: 'On-site installation of all items and final staging of the space.',
        status: 'upcoming',
    },
];

const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
};

const TimelineItem: React.FC<{ event: TimelineEvent; isLast: boolean }> = ({ event, isLast }) => {
    const getStatusStyles = () => {
        switch (event.status) {
            case 'completed':
                return {
                    iconBg: 'bg-green-500',
                    icon: <CheckIcon className="w-4 h-4 text-white" />,
                    ring: 'ring-green-500/30',
                    textColor: 'text-gray-900 dark:text-white',
                };
            case 'in-progress':
                return {
                    iconBg: 'bg-blue-500',
                    icon: <span className="h-2.5 w-2.5 bg-white rounded-full"></span>,
                    ring: 'ring-blue-500/30 animate-pulse',
                    textColor: 'text-blue-600 dark:text-blue-400 font-semibold',
                };
            case 'upcoming':
            default:
                return {
                    iconBg: 'bg-gray-300 dark:bg-gray-700',
                    icon: <span className="h-2.5 w-2.5 bg-white dark:bg-gray-400 rounded-full"></span>,
                    ring: 'ring-gray-500/20',
                    textColor: 'text-gray-500 dark:text-gray-400',
                };
        }
    };

    const { iconBg, icon, ring, textColor } = getStatusStyles();

    return (
        <li className="relative flex gap-x-4">
            {/* Vertical Line */}
            <div className={`absolute left-4 top-5 -ml-px mt-0.5 h-full w-0.5 ${isLast ? '' : 'bg-gray-200 dark:bg-gray-700'}`} aria-hidden="true" />
            
            {/* Icon */}
            <div className="relative flex-none flex h-10 items-center justify-center">
                <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ring-4 ring-offset-2 ring-offset-gray-100 dark:ring-offset-black ${iconBg} ${ring}`}>
                    {icon}
                </div>
            </div>

            {/* Content */}
            <div className="flex-auto py-1.5">
                <div className="flex items-center justify-between gap-x-2 flex-wrap">
                    <p className={`text-base font-semibold ${textColor}`}>{event.title}</p>
                    <time dateTime={event.date} className="flex-none text-sm text-gray-500 dark:text-gray-400">{formatDate(event.date)}</time>
                </div>
                <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-300">{event.description}</p>
            </div>
        </li>
    );
};


const ProjectTimeline: React.FC = () => {
    const [events, setEvents] = useState<TimelineEvent[]>(initialTimelineData);
    const [isAdding, setIsAdding] = useState(false);
    const [newEvent, setNewEvent] = useState({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0], // Default to today
        status: 'upcoming' as TimelineEvent['status'],
    });

    const sortedEvents = useMemo(() => {
        return [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [events]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewEvent(prev => ({ ...prev, [name]: value }));
    };

    const handleAddEvent = () => {
        if (!newEvent.title || !newEvent.date) {
            alert("Please provide a title and date.");
            return;
        }
        const eventToAdd: TimelineEvent = {
            id: Date.now(),
            ...newEvent,
        };
        setEvents(prev => [...prev, eventToAdd]);
        // Reset form
        setNewEvent({ title: '', description: '', date: new Date().toISOString().split('T')[0], status: 'upcoming' });
        setIsAdding(false);
    };

    return (
        <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 md:p-8">
            <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Project Timeline</h2>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">A visual overview of your project's key milestones from start to finish.</p>
                </div>
                {!isAdding && (
                     <Button variant="primary" onClick={() => setIsAdding(true)}>
                        <PlusIcon className="w-4 h-4 mr-2"/>
                        Add Update
                    </Button>
                )}
            </div>
            
            {isAdding && (
                <div className="mt-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 space-y-4 content-enter-animation">
                    <input
                        type="text"
                        name="title"
                        placeholder="Update Title"
                        value={newEvent.title}
                        onChange={handleInputChange}
                        className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500"
                    />
                     <textarea
                        name="description"
                        placeholder="Description (optional)"
                        rows={3}
                        value={newEvent.description}
                        onChange={handleInputChange}
                        className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <input
                            type="date"
                            name="date"
                            value={newEvent.date}
                            onChange={handleInputChange}
                            className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500"
                        />
                        <select
                            name="status"
                            value={newEvent.status}
                            onChange={handleInputChange}
                             className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="upcoming">Upcoming</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancel</Button>
                        <Button variant="primary" onClick={handleAddEvent}>Save Update</Button>
                    </div>
                </div>
            )}

            <ul role="list" className="mt-8 space-y-6">
                {sortedEvents.map((event, index) => (
                    <TimelineItem key={event.id} event={event} isLast={index === sortedEvents.length - 1} />
                ))}
            </ul>
        </div>
    );
};

export default ProjectTimeline;