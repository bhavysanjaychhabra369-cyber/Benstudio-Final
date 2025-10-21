import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Project, Stage, Task } from '../../types';
import { supabase } from '../../lib/supabaseClient';
import { MoreHorizontalIcon, PlusIcon, Trash2Icon, CheckIcon } from '../icons';

// --- Helper Functions ---
const formatCurrency = (amount?: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount || 0);
}

// --- Sub-components ---
const AddTaskInline: React.FC<{ stageId: string; onAddTask: (stageId: string, title: string) => void }> = ({ stageId, onAddTask }) => {
    const [title, setTitle] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isAdding) {
            inputRef.current?.focus();
        }
    }, [isAdding]);

    const handleSave = () => {
        if (title.trim()) {
            onAddTask(stageId, title.trim());
        }
        setTitle('');
        setIsAdding(false);
    };

    if (!isAdding) {
        return (
            <button onClick={() => setIsAdding(true)} className="mt-3 w-full flex items-center justify-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <PlusIcon className="w-4 h-4" /> Add task
            </button>
        );
    }

    return (
        <div className="mt-3">
            <input
                ref={inputRef}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                onBlur={handleSave}
                placeholder="New task..."
                className="w-full text-sm p-2 bg-gray-100 dark:bg-gray-800/80 rounded-lg border border-indigo-500 focus:outline-none"
            />
        </div>
    );
};

const StatusColumn: React.FC<{ stage: Stage; tasks: Task[]; onAddTask: (stageId: string, title: string) => void }> = ({ stage, tasks, onAddTask }) => (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-col">
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${stage.color}`}></span>
                <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200">{stage.name}</h4>
            </div>
            <span className="text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{tasks.length}</span>
        </div>
        <div className="mt-4 space-y-3 flex-grow">
            {tasks.map(task => (
                 <div key={task.id} className="bg-gray-100 dark:bg-gray-800/80 p-3 rounded-lg text-sm text-gray-800 dark:text-gray-200">{task.title}</div>
            ))}
        </div>
        <AddTaskInline stageId={stage.id} onAddTask={onAddTask} />
    </div>
);

// --- Main Component ---
const ProjectOverview: React.FC<{ project: Project }> = ({ project }) => {
    const [stages, setStages] = useState<Stage[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [editingTask, setEditingTask] = useState<{ id: string, title: string } | null>(null);
    const editInputRef = useRef<HTMLInputElement>(null);
    
    const [isAddingUpcoming, setIsAddingUpcoming] = useState(false);
    const [newUpcomingTask, setNewUpcomingTask] = useState({ title: '', dueDate: '' });

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [stagesRes, tasksRes] = await Promise.all([
                supabase.from('stages').select('*').eq('project_id', project.id).order('order', { ascending: true }),
                supabase.from('tasks').select('*').eq('project_id', project.id).order('created_at', { ascending: true })
            ]);

            if (stagesRes.error) throw stagesRes.error;
            if (tasksRes.error) throw tasksRes.error;

            setStages(stagesRes.data || []);
            setTasks(tasksRes.data || []);
        } catch (err: any) {
            setError(`Failed to load project data: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [project.id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    useEffect(() => {
        if (editingTask && editInputRef.current) {
            editInputRef.current.focus();
        }
    }, [editingTask]);

    // --- Task Management Functions ---

    const handleAddTaskToStage = async (stageId: string, title: string) => {
        const { error } = await supabase.from('tasks').insert({ project_id: project.id, stage_id: stageId, title });
        if (error) setError(error.message);
        else await fetchData();
    };

    const handleAddUpcomingTask = async () => {
        if (newUpcomingTask.title.trim()) {
            const { error } = await supabase.from('tasks').insert({ 
                project_id: project.id, 
                title: newUpcomingTask.title.trim(),
                due_date: newUpcomingTask.dueDate || null,
            });
            if (error) setError(error.message);
            else {
                setNewUpcomingTask({ title: '', dueDate: '' });
                setIsAddingUpcoming(false);
                await fetchData();
            }
        }
    };
    
    const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
        const { error } = await supabase.from('tasks').update(updates).eq('id', id);
        if (error) setError(error.message);
        else await fetchData();
        setEditingTask(null);
    };

    const handleDeleteTask = async (id: string) => {
        const { error } = await supabase.from('tasks').delete().eq('id', id);
        if (error) setError(error.message);
        else await fetchData();
    };
    
    const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleSaveEdit();
        else if (e.key === 'Escape') setEditingTask(null);
    };
    
    const handleSaveEdit = () => {
        if (editingTask) {
            handleUpdateTask(editingTask.id, { title: editingTask.title });
        }
    };
    
    // FIX: Add created_at to Task type to allow sorting.
    const upcomingTasks = tasks.filter(task => !task.stage_id).sort((a,b) => (a.completed ? 1 : -1) - (b.completed ? 1 : -1) || new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    const budgetRemaining = project.budget - (project.costs || 0);
    const budgetUtilization = project.budget > 0 ? ((project.costs || 0) / project.budget) * 100 : 0;

    if (loading) return <div>Loading...</div>;
    if (error) return <div className="text-red-500">{error}</div>;

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stages.map(stage => (
                    <StatusColumn
                        key={stage.id}
                        stage={stage}
                        tasks={tasks.filter(t => t.stage_id === stage.id)}
                        onAddTask={handleAddTaskToStage}
                    />
                ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6">
                     <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Upcoming Tasks</h3>
                        <button className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400">
                           <MoreHorizontalIcon className="w-5 h-5"/>
                        </button>
                    </div>
                    <ul className="mt-4 divide-y divide-gray-200 dark:divide-slate-800">
                        {upcomingTasks.map(task => (
                            <li key={task.id} className="group flex justify-between items-center py-3.5">
                                <div className="flex items-center gap-3.5 flex-grow min-w-0">
                                    <button onClick={() => handleUpdateTask(task.id, { completed: !task.completed })} className={`w-5 h-5 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-indigo-500 border-indigo-500' : 'border-slate-600 hover:border-indigo-500'}`}>
                                        {task.completed && <CheckIcon className="w-3 h-3 text-white" />}
                                    </button>
                                    {editingTask?.id === task.id ? (
                                        <input ref={editInputRef} type="text" value={editingTask.title} onChange={(e) => setEditingTask({...editingTask, title: e.target.value})} onBlur={handleSaveEdit} onKeyDown={handleEditKeyDown} className="bg-transparent border-b border-indigo-500 focus:outline-none text-sm text-slate-100 w-full" />
                                    ) : (
                                        <span onDoubleClick={() => setEditingTask({id: task.id, title: task.title})} className={`text-sm cursor-pointer truncate ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                                    <span className="text-sm text-slate-400">{task.due_date ? new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No date'}</span>
                                    <button onClick={() => handleDeleteTask(task.id)} className="text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2Icon className="w-4 h-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {isAddingUpcoming ? (
                        <div className="mt-4 p-3 bg-slate-800/50 rounded-lg space-y-3 transition-all">
                             <input autoFocus type="text" placeholder="Task title..." value={newUpcomingTask.title} onChange={(e) => setNewUpcomingTask(p => ({...p, title: e.target.value}))} className="w-full bg-transparent p-1 focus:outline-none border-b border-slate-600 focus:border-indigo-500 text-sm" />
                             <input type="date" value={newUpcomingTask.dueDate} onChange={(e) => setNewUpcomingTask(p => ({...p, dueDate: e.target.value}))} className="w-full bg-transparent p-1 focus:outline-none border-b border-slate-600 focus:border-indigo-500 text-sm" />
                             <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setIsAddingUpcoming(false)} className="text-xs px-3 py-1.5 rounded hover:bg-slate-700 text-slate-300">Cancel</button>
                                <button onClick={handleAddUpcomingTask} className="text-xs px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">Add Task</button>
                             </div>
                        </div>
                    ) : (
                        <button onClick={() => setIsAddingUpcoming(true)} className="mt-4 w-full flex items-center gap-2 text-sm text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                            <PlusIcon className="w-4 h-4" /> Add a task
                        </button>
                    )}
                </div>
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Earnings</p>
                        <p className="text-3xl font-semibold text-gray-900 dark:text-white mt-2">{formatCurrency(project.earnings)}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">out of {formatCurrency(project.budget)}</p>
                    </div>
                     <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Budget Remaining</p>
                        <p className="text-3xl font-semibold text-gray-900 dark:text-white mt-2">{formatCurrency(budgetRemaining)}</p>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-2">
                          <div className="bg-green-500 h-1.5 rounded-full" style={{width: `${budgetUtilization}%`}}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectOverview;