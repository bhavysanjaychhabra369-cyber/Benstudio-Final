import React, { useState, useEffect } from 'react';
import StatCard from './dashboard/StatCard';
import InfoList from './dashboard/InfoList';
import ActionCard from './dashboard/ActionCard';
import { 
    BriefcaseIcon,
    DollarSignIcon, 
    DocumentIcon,
    RugIcon,
    SofaIcon,
    CheckSquareIcon,
    UsersIcon,
} from './icons';
import { Project, ActiveView } from '../types';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

const Dashboard: React.FC<DashboardProps> = ({ user, onSelectProject, onSetActiveView, onNewProject, refreshKey }) => {
    const [greeting, setGreeting] = useState('');
    const [stats, setStats] = useState({
        totalRevenue: 0,
        projectsInProgress: 0,
        completedProjects: 0,
        totalClients: 0,
    });
    const userName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email || "User";

    useEffect(() => {
        const getGreeting = () => {
            const currentHour = new Date().getHours();
            if (currentHour < 12) {
                return 'Good morning';
            } else if (currentHour < 18) {
                return 'Good afternoon';
            } else {
                return 'Good evening';
            }
        };
        setGreeting(getGreeting());
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data: projects, error } = await supabase
                    .from('projects')
                    .select('earnings, status, client');
                
                if (error) throw error;

                if (projects) {
                    const totalRevenue = projects.reduce((sum, p) => sum + (p.earnings || 0), 0);
                    const projectsInProgress = projects.filter(p => p.status === 'In Progress').length;
                    const completedProjects = projects.filter(p => p.status === 'Completed').length;
                    const totalClients = new Set(projects.map(p => p.client)).size;
                    
                    setStats({
                        totalRevenue,
                        projectsInProgress,
                        completedProjects,
                        totalClients
                    });
                }
            } catch (error) {
                console.error("Error fetching dashboard stats:", error);
                // In case of an error, stats will remain at their initial 0 values.
            }
        };

        fetchStats();
    }, [refreshKey]);


    return (
        <>
            <div className="space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">{greeting}, {userName}</h1>
                    <p className="mt-1 text-lg text-gray-500 dark:text-gray-400">Here's your studio overview for today.</p>
                </header>
                
                <main className="space-y-8">
                    {/* Stat Cards Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard 
                            icon={<DollarSignIcon className="w-6 h-6" />} 
                            title="Total Revenue" 
                            value={stats.totalRevenue.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                            change="All-time project earnings" 
                            trend="up"
                        />
                        <StatCard 
                            icon={<BriefcaseIcon className="w-6 h-6" />} 
                            title="Projects in Motion" 
                            value={stats.projectsInProgress.toString()} 
                            change="Currently active projects" 
                            trend="up"
                        />
                        <StatCard 
                            icon={<CheckSquareIcon className="w-6 h-6" />} 
                            title="Completed Projects" 
                            value={stats.completedProjects.toString()} 
                            change="All-time completed" 
                            trend="up"
                        />
                        <StatCard 
                            icon={<UsersIcon className="w-6 h-6" />} 
                            title="Total Clients" 
                            value={stats.totalClients.toString()} 
                            change="Unique clients served" 
                            trend="up"
                        />
                    </div>

                    {/* Main Content Area */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Recent Projects List */}
                        <div className="lg:col-span-2">
                             <InfoList onItemClick={onSelectProject} onSetActiveView={onSetActiveView} refreshKey={refreshKey} />
                        </div>

                        {/* Action Cards */}
                        <div className="lg:col-span-1 space-y-6">
                           <ActionCard 
                                icon={<DocumentIcon className="w-8 h-8"/>} 
                                title="New Project"
                                onClick={onNewProject}
                           />
                           <ActionCard 
                                icon={<SofaIcon className="w-8 h-8"/>} 
                                title="New Custom Furniture"
                                onClick={() => onSetActiveView('custom-furniture')}
                           />
                           <ActionCard 
                                icon={<RugIcon className="w-8 h-8"/>} 
                                title="New Custom Rug"
                                onClick={() => onSetActiveView('custom-rug')}
                           />
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

interface DashboardProps {
    user: User | null;
    onSelectProject: (project: Project) => void;
    onSetActiveView: (view: ActiveView) => void;
    onNewProject: () => void;
    refreshKey: number;
}

export default Dashboard;