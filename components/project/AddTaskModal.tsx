import React, { useState } from 'react';
import { XIcon } from '../icons';
import Button from '../Button';

interface AddTaskModalProps {
  columnTitle: string;
  onClose: () => void;
  onAddTask: (task: { title: string; dueDate: string }) => void;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ columnTitle, onClose, onAddTask }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAddTask({ title, dueDate });
      onClose();
    }
  };

  return (
    <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4" 
        style={{ animation: 'modal-fade-in 0.3s ease-out' }} 
        role="dialog"
        aria-modal="true"
    >
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
        <div 
            className="relative w-full max-w-md bg-white dark:bg-[#121212] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800"
            style={{ animation: 'modal-content-slide-in 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}
        >
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Task to "{columnTitle}"</h3>
                <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors" aria-label="Close modal">
                    <XIcon />
                </button>
            </div>
            <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-4">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Task Title</label>
                        <input
                            id="title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Finalize color palette"
                            className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Due Date (Optional)</label>
                        <input
                            id="dueDate"
                            type="text"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            placeholder="e.g., July 15"
                            className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        />
                    </div>
                </div>

                <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800 flex items-center justify-end gap-3">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary">
                        Add Task
                    </Button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default AddTaskModal;