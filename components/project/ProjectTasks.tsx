import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { PlusIcon, MoreHorizontalIcon } from '../icons';
import AddTaskModal from './AddTaskModal';

// Sample data structures
interface Task {
  id: string;
  title: string;
  dueDate: string;
  assignees: { name: string; avatarUrl: string; }[];
}

interface TaskColumn {
  id: 'todo' | 'inProgress' | 'completed';
  title: string;
  tasks: Task[];
  color: string;
}

const initialTasks: TaskColumn[] = [
  {
    id: 'todo',
    title: 'To Do',
    color: 'bg-gray-500',
    tasks: [
      { id: 'task-1', title: 'Draft initial design concepts', dueDate: 'June 28', assignees: [{ name: 'Alice', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' }] },
      { id: 'task-2', title: 'Source fabric samples for sofa', dueDate: 'July 5', assignees: [{ name: 'Bob', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704e' }] },
    ],
  },
  {
    id: 'inProgress',
    title: 'In Progress',
    color: 'bg-blue-500',
    tasks: [
      { id: 'task-3', title: 'Finalize moodboard with client feedback', dueDate: 'June 30', assignees: [{ name: 'Alice', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' }] },
      { id: 'task-4', title: 'Create 3D renderings of the main living space', dueDate: 'July 12', assignees: [{ name: 'Charlie', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704f' }, { name: 'Alice', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' }] },
    ],
  },
  {
    id: 'completed',
    title: 'Completed',
    color: 'bg-green-500',
    tasks: [
      { id: 'task-5', title: 'Initial client kick-off meeting', dueDate: 'June 15', assignees: [{ name: 'Bob', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704e' }] },
    ],
  }
];

const TaskCard: React.FC<{ task: Task }> = ({ task }) => (
    <div className="group bg-white dark:bg-gray-800/80 p-3 rounded-lg border border-gray-200 dark:border-gray-700/50 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all cursor-grab">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 break-words">{task.title}</p>
        <div className="flex justify-between items-center mt-3">
            <span className="text-xs text-gray-500 dark:text-gray-400">{task.dueDate}</span>
            <div className="flex -space-x-2">
                {task.assignees.map(assignee => (
                    <img key={assignee.name} src={assignee.avatarUrl} alt={assignee.name} title={assignee.name} className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800" />
                ))}
            </div>
        </div>
    </div>
);

// FIX: Removed stale comment about innerRef prop type as it was already correct.
const TaskColumnComponent: React.FC<{ column: TaskColumn; children: React.ReactNode; onAddTaskClick: () => void; innerRef: React.Ref<HTMLDivElement>; [key: string]: any; }> = ({ column, children, onAddTaskClick, innerRef, ...props }) => (
    <div ref={innerRef} {...props} className="bg-gray-100 dark:bg-gray-900/50 rounded-xl p-4 flex flex-col flex-1 min-w-[320px] max-w-[320px]">
        <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${column.color}`}></span>
                <h4 className="font-semibold text-base text-gray-800 dark:text-gray-200">{column.title}</h4>
                <span className="text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full">{column.tasks.length}</span>
            </div>
            <button className="text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 p-1 rounded-full">
                <MoreHorizontalIcon className="w-5 h-5" />
            </button>
        </div>
        <div className="space-y-3 h-full overflow-y-auto pr-2 -mr-2">
            {children}
        </div>
         <button onClick={onAddTaskClick} className="mt-3 w-full flex items-center justify-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800/50">
            <PlusIcon className="w-4 h-4" /> Add task
        </button>
    </div>
);

const ProjectTasks: React.FC = () => {
    const [taskColumns, setTaskColumns] = useState<TaskColumn[]>(initialTasks);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [addingToColumn, setAddingToColumn] = useState<string | null>(null);
    
    const onDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;
        
        const startColumn = taskColumns.find(col => col.id === source.droppableId);
        const finishColumn = taskColumns.find(col => col.id === destination.droppableId);

        if (!startColumn || !finishColumn) return;

        if (startColumn === finishColumn) {
            const newTasks = Array.from(startColumn.tasks);
            const [reorderedTask] = newTasks.splice(source.index, 1);
            newTasks.splice(destination.index, 0, reorderedTask);

            const newColumn = { ...startColumn, tasks: newTasks };
            const newTaskColumns = taskColumns.map(col => (col.id === newColumn.id ? newColumn : col));
            setTaskColumns(newTaskColumns);
        } else {
            const startTasks = Array.from(startColumn.tasks);
            const [movedTask] = startTasks.splice(source.index, 1);
            const newStartColumn = { ...startColumn, tasks: startTasks };

            const finishTasks = Array.from(finishColumn.tasks);
            finishTasks.splice(destination.index, 0, movedTask);
            const newFinishColumn = { ...finishColumn, tasks: finishTasks };

            const newTaskColumns = taskColumns.map(col => {
                if (col.id === newStartColumn.id) return newStartColumn;
                if (col.id === newFinishColumn.id) return newFinishColumn;
                return col;
            });
            setTaskColumns(newTaskColumns);
        }
    };

    const handleOpenModal = (columnId: string) => {
        setAddingToColumn(columnId);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setAddingToColumn(null);
    };
    
    const handleAddTask = ({ title, dueDate }: { title: string; dueDate: string }) => {
        if (!addingToColumn) return;

        const newTask: Task = {
            id: `task-${Date.now()}`,
            title,
            dueDate,
            assignees: [] // Start with no assignees
        };

        const newTaskColumns = taskColumns.map(column => {
            if (column.id === addingToColumn) {
                return {
                    ...column,
                    tasks: [...column.tasks, newTask]
                };
            }
            return column;
        });
        setTaskColumns(newTaskColumns);
    };
    
    const columnToAdd = taskColumns.find(c => c.id === addingToColumn);

    return (
        <>
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex gap-6 overflow-x-auto pb-4">
                     {taskColumns.map(column => (
                        <Droppable key={column.id} droppableId={column.id}>
                            {(provided) => (
                                <TaskColumnComponent 
                                    column={column} 
                                    // FIX: Removed stale comment about passing innerRef via lambda as it was already correct.
                                    innerRef={(el) => provided.innerRef(el)}
                                    {...provided.droppableProps}
                                    onAddTaskClick={() => handleOpenModal(column.id)}
                                >
                                    {column.tasks.map((task, index) => (
                                        <Draggable key={task.id} draggableId={task.id} index={index}>
                                            {(provided) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                >
                                                    <TaskCard task={task} />
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </TaskColumnComponent>
                            )}
                        </Droppable>
                    ))}
                </div>
            </DragDropContext>

             {isModalOpen && columnToAdd && (
                <AddTaskModal 
                    columnTitle={columnToAdd.title}
                    onClose={handleCloseModal}
                    onAddTask={handleAddTask}
                />
            )}
        </>
    );
};

export default ProjectTasks;