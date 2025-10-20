import React from 'react';

// Sample data
const pendingTasks = [
  { id: 1, name: 'Finalize moodboard for TechCorp', project: 'TechCorp Website Redesign', dueDate: '3 days' },
  { id: 2, name: 'Send initial mockups to FashionHub', project: 'E-commerce Platform', dueDate: '5 days' },
  { id: 3, name: 'Order material samples for InnovateX project', project: 'Mobile App for StartUp', dueDate: '1 week' },
  { id: 4, name: 'Client follow-up call with Global Ads', project: 'Marketing Campaign', dueDate: '1 week' },
  { id: 5, name: 'Review brand identity concepts', project: 'New Wave Co. Brand Identity', dueDate: '2 weeks' },
];

const PendingTasks: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 backdrop-blur-sm">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Pending Tasks</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        You have {pendingTasks.length} tasks that need your attention.
      </p>
      <div className="mt-6 flow-root">
        <ul role="list" className="-my-5 divide-y divide-gray-200 dark:divide-gray-800">
          {pendingTasks.map((task) => (
            <li key={task.id} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <input 
                  type="checkbox" 
                  className="mt-1 h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-transparent flex-shrink-0"
                  aria-label={`Mark task as complete: ${task.name}`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{task.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{task.project}</p>
                </div>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">{task.dueDate}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default PendingTasks;
