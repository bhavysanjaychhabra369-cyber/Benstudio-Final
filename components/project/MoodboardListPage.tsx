import React, { useState } from 'react';
import { PlusIcon, ImageIcon } from '../icons';
import Button from '../Button';

// Local Storage Hook
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };
  return [storedValue, setValue];
}

interface Moodboard {
    id: string;
    name: string;
}

interface MoodboardListPageProps {
    onSelectMoodboard: (moodboard: Moodboard) => void;
}

const MoodboardListPage: React.FC<MoodboardListPageProps> = ({ onSelectMoodboard }) => {
    const [moodboards, setMoodboards] = useLocalStorage<Moodboard[]>('project-moodboards', []);
    const [newMoodboardName, setNewMoodboardName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const handleCreateMoodboard = () => {
        if (newMoodboardName.trim()) {
            const newMoodboard: Moodboard = {
                id: `mb-${Date.now()}`,
                name: newMoodboardName.trim(),
            };
            setMoodboards(prev => [...prev, newMoodboard]);
            setNewMoodboardName('');
            setIsCreating(false);
        }
    };

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Moodboards</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Collect inspiration, products, and ideas for your project.</p>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {moodboards.map(mb => (
                    <button 
                        key={mb.id} 
                        onClick={() => onSelectMoodboard(mb)}
                        className="group aspect-w-1 aspect-h-1 bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10"
                    >
                        <ImageIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-4 transition-colors group-hover:text-indigo-500" />
                        <h2 className="font-semibold text-gray-800 dark:text-gray-200">{mb.name}</h2>
                    </button>
                ))}

                {/* Create New Moodboard Card */}
                <div className="aspect-w-1 aspect-h-1 bg-gray-50 dark:bg-gray-900/30 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center text-center">
                    {isCreating ? (
                        <div className="w-full">
                            <input 
                                type="text"
                                autoFocus
                                value={newMoodboardName}
                                onChange={e => setNewMoodboardName(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleCreateMoodboard()}
                                placeholder="Moodboard Name"
                                className="w-full p-2 text-center bg-transparent border-b-2 border-gray-400 dark:border-gray-600 focus:outline-none focus:border-indigo-500"
                            />
                            <div className="flex gap-2 mt-4">
                                <Button variant="secondary" onClick={() => setIsCreating(false)} className="py-1 px-3 text-sm flex-1">Cancel</Button>
                                <Button variant="primary" onClick={handleCreateMoodboard} className="py-1 px-3 text-sm flex-1">Create</Button>
                            </div>
                        </div>
                    ) : (
                        <button 
                            onClick={() => setIsCreating(true)}
                            className="group flex flex-col items-center justify-center"
                        >
                            <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center mb-4 transition-colors group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50">
                                <PlusIcon className="w-8 h-8 text-gray-500 dark:text-gray-400 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                            </div>
                            <h2 className="font-semibold text-gray-600 dark:text-gray-300">New Moodboard</h2>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MoodboardListPage;