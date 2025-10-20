import React, { useState, useRef, useEffect } from 'react';
import { Project } from '../../types';
import { MoreHorizontalIcon, PlusIcon, Trash2Icon, CheckIcon } from '../icons';

interface ProjectOverviewProps {
    project: Project;
}

const StatusColumn: React.FC<{ title: string; taskCount: number, color: string }> = ({ title, taskCount, color }) => (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${color}`}></span>
                <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200">{title}</h4>
            </div>
            <span className="text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{taskCount}</span>
        </div>
        <div className="mt-4 space-y-3">
            {/* Placeholder tasks */}
            <div className="bg-gray-100 dark:bg-gray-800/80 p-3 rounded-lg text-sm">Initial client meeting notes</div>
            <div className="bg-gray-100 dark:bg-gray-800/80 p-3 rounded-lg text-sm">Finalize moodboard</div>
        </div>
         <button className="mt-3 w-full flex items-center justify-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <PlusIcon className="w-4 h-4" /> Add task
        </button>
    </div>
);

// NEW Task interface and initial data
interface Task {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

const initialTasks: Task[] = [
  { id: '1', title: 'Draft initial design concepts', dueDate: 'June 28', completed: false },
  { id: '2', title: 'Send client quote for approval', dueDate: 'July 2', completed: false },
  { id: '3', title: 'Order furniture from vendor', dueDate: 'July 10', completed: false },
  { id: '4', title: 'Schedule delivery', dueDate: 'July 25', completed: false },
];

const ProjectOverview: React.FC<ProjectOverviewProps> = ({ project }) => {
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [isAdding, setIsAdding] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDueDate, setNewTaskDueDate] = useState('');
    const [editingTask, setEditingTask] = useState<{ id: string, title: string } | null>(null);
    const editInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editingTask && editInputRef.current) {
            editInputRef.current.focus();
            editInputRef.current.select();
        }
    }, [editingTask]);

    const handleToggleComplete = (id: string) => {
        setTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
    };

    const handleAddTask = () => {
        if (newTaskTitle.trim()) {
            const newTask: Task = {
                id: `task-${Date.now()}`,
                title: newTaskTitle.trim(),
                dueDate: newTaskDueDate.trim() || 'No date',
                completed: false,
            };
            setTasks([...tasks, newTask]);
            setNewTaskTitle('');
            setNewTaskDueDate('');
            setIsAdding(false);
        }
    };
    
    const handleDeleteTask = (id: string) => {
        setTasks(tasks.filter(task => task.id !== id));
    };

    const handleStartEdit = (task: Task) => {
        setEditingTask({ id: task.id, title: task.title });
    };

    const handleSaveEdit = () => {
        if (editingTask) {
            setTasks(tasks.map(task => task.id === editingTask.id ? { ...task, title: editingTask.title.trim() || task.title } : task));
            setEditingTask(null);
        }
    };
    
    const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (editingTask) {
            setEditingTask({ ...editingTask, title: e.target.value });
        }
    };
    
    const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSaveEdit();
        } else if (e.key === 'Escape') {
            setEditingTask(null);
        }
    };

    return (
        <div className="space-y-8">
            {/* Status Sub-boards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatusColumn title="Design" taskCount={3} color="bg-purple-500" />
                <StatusColumn title="Procurement" taskCount={5} color="bg-orange-500" />
                <StatusColumn title="Logistics" taskCount={2} color="bg-blue-500" />
                <StatusColumn title="Installation" taskCount={1} color="bg-green-500" />
            </div>
            
            {/* Financials & Tasks */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6">
                     <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Upcoming Tasks</h3>
                        <button className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400">
                           <MoreHorizontalIcon className="w-5 h-5"/>
                        </button>
                    </div>
                    <ul className="mt-4 divide-y divide-gray-200 dark:divide-slate-800">
                        {tasks.map(task => (
                            <li key={task.id} className="group flex justify-between items-center py-3.5">
                                <div className="flex items-center gap-3.5 flex-grow min-w-0">
                                    <button onClick={() => handleToggleComplete(task.id)} className={`w-5 h-5 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-indigo-500 border-indigo-500' : 'border-slate-600 hover:border-indigo-500'}`}>
                                        {task.completed && <CheckIcon className="w-3 h-3 text-white" />}
                                    </button>
                                    {editingTask?.id === task.id ? (
                                        <input
                                            ref={editInputRef}
                                            type="text"
                                            value={editingTask.title}
                                            onChange={handleEditChange}
                                            onBlur={handleSaveEdit}
                                            onKeyDown={handleEditKeyDown}
                                            className="bg-transparent border-b border-indigo-500 focus:outline-none text-sm text-slate-100 w-full"
                                        />
                                    ) : (
                                        <span onDoubleClick={() => handleStartEdit(task)} className={`text-sm cursor-pointer truncate ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                                    <span className="text-sm text-slate-400">{task.dueDate}</span>
                                    <button onClick={() => handleDeleteTask(task.id)} className="text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2Icon className="w-4 h-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {isAdding ? (
                        <div className="mt-4 p-3 bg-slate-800/50 rounded-lg space-y-3 transition-all">
                             <input autoFocus type="text" placeholder="Task title..." value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} className="w-full bg-transparent p-1 focus:outline-none border-b border-slate-600 focus:border-indigo-500 text-sm" />
                             <input type="text" placeholder="Due date (e.g., July 30)" value={newTaskDueDate} onChange={(e) => setNewTaskDueDate(e.target.value)} className="w-full bg-transparent p-1 focus:outline-none border-b border-slate-600 focus:border-indigo-500 text-sm" />
                             <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setIsAdding(false)} className="text-xs px-3 py-1.5 rounded hover:bg-slate-700 text-slate-300">Cancel</button>
                                <button onClick={handleAddTask} className="text-xs px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">Add Task</button>
                             </div>
                        </div>
                    ) : (
                        <button onClick={() => setIsAdding(true)} className="mt-4 w-full flex items-center gap-2 text-sm text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                            <PlusIcon className="w-4 h-4" /> Add a task
                        </button>
                    )}
                </div>
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Earnings</p>
                        <p className="text-3xl font-semibold text-gray-900 dark:text-white mt-2">$12,500</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">out of {project.budget}</p>
                    </div>
                     <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Budget Remaining</p>
                        <p className="text-3xl font-semibold text-gray-900 dark:text-white mt-2">$37,500</p>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-2">
                          <div className="bg-green-500 h-1.5 rounded-full" style={{width: '75%'}}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectOverview;
