import React, { useState, useEffect } from 'react';
import StatCard from './dashboard/StatCard';
import ActionCard from './dashboard/ActionCard';
import { 
    CatalogueIcon,
    CoinIcon,
    BriefcaseIcon,
    TrophyIcon,
    UsersIcon,
    ProjectsIcon,
    FurnitureGenIcon,
    BentCustomsIcon,
    RocketLaunchIcon,
    SparklesIcon,
} from './icons';
import { Project, ActiveView } from '../types';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
import LiveMarketFeed from './dashboard/LiveMarketFeed';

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
            }
        };

        fetchStats();
    }, [refreshKey]);


    return (
        <div className="space-y-16">
            <header className="flex flex-col lg:flex-row justify-between items-start gap-8">
                <div className="space-y-4">
                    <h1 className="text-5xl font-bold text-gray-800 dark:text-gray-200 tracking-tight">{greeting}, {userName}.</h1>
                    <p className="text-xl text-gray-500 dark:text-gray-400">What are you up to today?</p>
                </div>
                <div className="w-full lg:w-auto flex-shrink-0">
                    <LiveMarketFeed />
                </div>
            </header>
            
            <main className="space-y-16">
                {/* Stat Cards Section */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <StatCard 
                        title="Total Revenue" 
                        value={stats.totalRevenue}
                        change="All-time project earnings" 
                        isCurrency
                        icon={<CoinIcon className="w-8 h-8" />}
                    />
                    <StatCard 
                        title="Projects in Motion" 
                        value={stats.projectsInProgress} 
                        change="Currently active projects" 
                        icon={<BriefcaseIcon className="w-8 h-8 text-blue-500" />}
                    />
                    <StatCard 
                        title="Completed Projects" 
                        value={stats.completedProjects} 
                        change="All-time completed" 
                        icon={<TrophyIcon className="w-8 h-8 text-amber-500" />}
                    />
                    <StatCard 
                        title="Total Clients" 
                        value={stats.totalClients} 
                        change="Unique clients served" 
                        icon={<UsersIcon className="w-8 h-8 text-purple-500" />}
                    />
                </div>

                {/* Action Cards Section */}
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <ActionCard 
                        number="01" 
                        title="New Project" 
                        icon={<ProjectsIcon className="w-full h-full"/>} 
                        color="bg-pink-300 text-black" 
                        onClick={onNewProject} 
                        description="Start a new client project from scratch." 
                    />
                     <ActionCard 
                        number="02" 
                        title="Catalogue" 
                        description="Browse our curated collection of high-end furniture." 
                        icon={<CatalogueIcon className="w-full h-full"/>} 
                        color="bg-stone-100 text-black" 
                        onClick={() => onSetActiveView('catalogue')} 
                    />
                    <ActionCard 
                        number="03" 
                        title="New Arrivals" 
                        description="Newly Launched Products." 
                        icon={<RocketLaunchIcon className="w-full h-full"/>} 
                        color="bg-amber-300 text-black" 
                        onClick={() => onSetActiveView('catalogue')} 
                    />
                    <ActionCard 
                        number="04" 
                        title="Looks" 
                        description="Our Designer curated looks." 
                        icon={<SparklesIcon className="w-full h-full"/>}
                        color="bg-violet-300 text-black" 
                        onClick={() => onSetActiveView('looks')}
                    />
                    <ActionCard 
                        number="05" 
                        title="Custom Furniture" 
                        description="Design unique furniture pieces with our AI-powered tools." 
                        icon={<FurnitureGenIcon className="w-full h-full"/>} 
                        color="bg-lime-300 text-black" 
                        onClick={() => onSetActiveView('custom-furniture')} 
                        hasArrow 
                    />
                    <ActionCard 
                        number="06" 
                        title="Remix" 
                        description="Generate unique room concepts with random product combinations." 
                        icon={<BentCustomsIcon className="w-full h-full"/>} 
                        color="bg-cyan-300 text-black" 
                        onClick={() => onSetActiveView('remix')} 
                    />
                </div>
            </main>
        </div>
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