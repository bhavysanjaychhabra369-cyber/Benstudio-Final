import React, { useState, useEffect } from 'react';
import { Project, ActiveView } from '../../types';
import { supabase, supabaseUrl } from '../../lib/supabaseClient';

interface InfoListProps {
  onItemClick: (project: Project) => void;
  onSetActiveView: (view: ActiveView) => void;
  refreshKey: number;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

const InfoList: React.FC<InfoListProps> = ({ onItemClick, onSetActiveView, refreshKey }) => {
    const [recentProjects, setRecentProjects] = useState<Project[]>([]);
    const [totalInProgress, setTotalInProgress] = useState(0);

    useEffect(() => {
        const fetchInfo = async () => {
            if (supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL')) {
                return; // Fail gracefully if not configured
            }
            try {
                // Fetch recent 5 projects (assuming a 'created_at' column)
                const { data: recent, error: recentError } = await supabase
                    .from('projects')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(5);
                if (recentError) throw recentError;
                setRecentProjects(recent || []);

                // Fetch count of in-progress projects
                const { count, error: countError } = await supabase
                    .from('projects')
                    .select('*', { count: 'exact', head: true })
                    .eq('status', 'In Progress');
                if (countError) throw countError;
                setTotalInProgress(count || 0);
            } catch (error) {
                console.error("Error fetching dashboard info:", error);
            }
        };
        fetchInfo();
    }, [refreshKey]);

    return (
        <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 backdrop-blur-sm h-full">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Projects</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        You have {totalInProgress} projects in progress.
                    </p>
                </div>
                <button
                    onClick={() => onSetActiveView('projects')}
                    className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                    View All
                </button>
            </div>
            <div className="mt-4 flow-root">
                {recentProjects.length > 0 ? (
                    <ul role="list" className="-my-5 divide-y divide-gray-200 dark:divide-gray-800">
                        {recentProjects.map((project) => (
                            <li key={project.id} className="py-2">
                                <button
                                    onClick={() => onItemClick(project)}
                                    className="w-full text-left group transition-all duration-200 p-2 -m-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    aria-label={`View project: ${project.name}`}
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="flex-shrink-0">
                                            <span className={`h-2.5 w-2.5 rounded-full ${project.color}`} aria-hidden="true" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{project.name}</p>
                                            <p className="truncate text-sm text-gray-500 dark:text-gray-400">{project.client}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(project.budget)}</p>
                                        </div>
                                    </div>
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                        <p>No recent projects found.</p>
                        <p className="text-xs">Create a new project to see it here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InfoList;