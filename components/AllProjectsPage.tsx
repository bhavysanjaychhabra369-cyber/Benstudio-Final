import React, { useState, useMemo, useEffect } from 'react';
import { supabase, supabaseUrl } from '../lib/supabaseClient';
import { Project } from '../types';
import ProjectCard from './ProjectCard';
import Button from './Button';
import { PlusIcon, SearchIcon } from './icons';

interface AllProjectsPageProps {
    onSelectProject: (project: Project) => void;
    onNewProject: () => void;
    refreshKey: number;
}

const projectStatuses: Project['status'][] = ['In Progress', 'Completed', 'On Hold'];

const AllProjectsPage: React.FC<AllProjectsPageProps> = ({ onSelectProject, onNewProject, refreshKey }) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<Project['status'] | 'All'>('All');

    useEffect(() => {
        const fetchProjects = async () => {
            setLoading(true);
            if (supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL')) {
                setError('Supabase is not configured. Please add your project URL and anon key to lib/supabaseClient.ts');
                setLoading(false);
                return;
            }
            try {
                const { data, error: dbError } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
                if (dbError) throw dbError;
                setProjects(data || []);
            } catch (err: any) {
                setError('Failed to fetch projects. Ensure you have created a "projects" table in Supabase and enabled Row Level Security (RLS) for reads.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, [refreshKey]);

    const filteredProjects = useMemo(() => {
        return projects
            .filter(project => statusFilter === 'All' || project.status === statusFilter)
            .filter(project =>
                project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (project.client && project.client.toLowerCase().includes(searchTerm.toLowerCase()))
            );
    }, [searchTerm, statusFilter, projects]);
    
    const renderContent = () => {
        if (loading) {
            return <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading projects...</div>;
        }

        if (error) {
            return (
                <div className="text-center py-20 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-red-800 dark:text-red-200">Database Connection Error</h2>
                    <p className="mt-2 text-red-600 dark:text-red-300">{error}</p>
                </div>
            );
        }

        if (filteredProjects.length === 0) {
            return (
                <div className="text-center py-20 col-span-full">
                    <p className="text-gray-500 dark:text-gray-400">No projects found matching your criteria.</p>
                </div>
            );
        }

        return (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProjects.map(project => (
                    <ProjectCard key={project.name} project={project} onClick={() => onSelectProject(project)} />
                ))}
            </div>
        );
    };

    return (
        <div>
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white">All Projects</h1>
                    <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Manage, view, and organize all your ongoing and completed projects.</p>
                </div>
                <Button variant="primary" onClick={onNewProject} className="flex-shrink-0">
                    <PlusIcon className="w-4 h-4 mr-2" />
                    New Project
                </Button>
            </header>

            {/* Filters and Search */}
            <div className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:max-w-xs">
                    <input
                        type="text"
                        placeholder="Search by name or client..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        aria-label="Search projects"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                    {(['All', ...projectStatuses] as const).map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex-shrink-0 ${
                                statusFilter === status
                                    ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-md'
                                    : 'bg-white dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Projects Grid */}
            {renderContent()}
        </div>
    );
};

export default AllProjectsPage;