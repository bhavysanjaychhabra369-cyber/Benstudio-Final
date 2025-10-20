import React, { useState, useEffect } from 'react';
import StatCard from './dashboard/StatCard';
import InfoList from './dashboard/InfoList';
import ActionCard from './dashboard/ActionCard';
import { 
    ActivityIcon, 
    BriefcaseIcon,
    CreditCardIcon, 
    DollarSignIcon, 
    DocumentIcon,
    RugIcon,
    SofaIcon,
} from './icons';
import { Project, ActiveView } from '../types';

const Dashboard: React.FC<DashboardProps> = ({ onSelectProject, onSetActiveView, onNewProject }) => {
    const [greeting, setGreeting] = useState('');
    const userName = "Alex"; // Placeholder for dynamic user name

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
                            value="$45,231.89" 
                            change="+20.1% from last month" 
                            trend="up"
                        />
                        <StatCard 
                            icon={<BriefcaseIcon className="w-6 h-6" />} 
                            title="Projects in Motion" 
                            value="12" 
                            change="+2 from last month" 
                            trend="up"
                        />
                        <StatCard 
                            icon={<CreditCardIcon className="w-6 h-6" />} 
                            title="Sales" 
                            value="+12,234" 
                            change="+19% from last month" 
                            trend="up"
                        />
                        <StatCard 
                            icon={<ActivityIcon className="w-6 h-6" />} 
                            title="Active Now" 
                            value="+573" 
                            change="+201 since last hour" 
                            trend="down"
                        />
                    </div>

                    {/* Main Content Area */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Recent Projects List */}
                        <div className="lg:col-span-2">
                             <InfoList onItemClick={onSelectProject} onSetActiveView={onSetActiveView} />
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
    onSelectProject: (project: Project) => void;
    onSetActiveView: (view: ActiveView) => void;
    onNewProject: () => void;
}

export default Dashboard;