import React from 'react';
import LogoIcon from './icons/LogoIcon';
import { useTheme } from './ThemeProvider';
import { useAuth } from '../contexts/AuthContext';
import { 
    SunIcon, 
    MoonIcon, 
    ChevronLeftIcon,
    ProjectsIcon,
    CoinIcon,
    OrdersIcon,
    CatalogueIcon,
    BulkOrderingIcon,
    DashboardIcon,
    ProfileIcon,
    RoomPlannerIcon,
    BentCustomsIcon,
    UsersIcon,
    SparklesIcon,
    LogOutIcon,
    GitMergeIcon,
    PortfolioIcon
} from './icons';
import { ActiveView } from '../types';
import { User } from '@supabase/supabase-js';

interface SidebarProps {
  user: User | null;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
}

const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: <DashboardIcon className="w-6 h-6" /> },
    { id: 'projects' as const, label: 'Projects', icon: <ProjectsIcon className="w-6 h-6" /> },
    { id: 'my-creations' as const, label: 'My Creations', icon: <PortfolioIcon className="w-6 h-6" /> },
    { id: 'find-designers' as const, label: 'Find Designers', icon: <UsersIcon className="w-6 h-6" /> },
    { id: 'leads' as const, label: 'Leads', icon: <CoinIcon className="w-6 h-6" /> },
    { id: 'orders' as const, label: 'Orders', icon: <OrdersIcon className="w-6 h-6" /> },
    { id: 'catalogue' as const, label: 'Catalogue', icon: <CatalogueIcon className="w-6 h-6" /> },
    { id: 'bent-customs' as const, label: 'Bent Customs', icon: <BentCustomsIcon className="w-6 h-6" /> },
    { id: 'ai-room-generator' as const, label: 'AI Room Generator', icon: <SparklesIcon className="w-6 h-6" /> },
    { id: 'remix' as const, label: 'Remix', icon: <GitMergeIcon className="w-6 h-6" /> },
    { id: 'bulk-ordering' as const, label: 'Bulk Ordering', icon: <BulkOrderingIcon className="w-6 h-6" /> },
    { id: 'room-planner' as const, label: 'Room Planner', icon: <RoomPlannerIcon className="w-6 h-6" /> },
    { id: 'profile' as const, label: 'Profile', icon: <ProfileIcon className="w-6 h-6" /> },
];

const ThemeToggleButton: React.FC<{isCollapsed: boolean}> = ({ isCollapsed }) => {
    const { theme, toggleTheme } = useTheme();
    const label = `Switch to ${theme === 'light' ? 'dark' : 'light'} mode`;
    return (
        <button
            onClick={toggleTheme}
            className={`flex items-center gap-4 w-full h-12 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800/50 transition-colors ${isCollapsed ? 'justify-center' : 'px-4'}`}
            aria-label={label}
        >
            {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
            {!isCollapsed && <span className="text-sm font-medium">Theme</span>}
        </button>
    )
}

const Sidebar: React.FC<SidebarProps> = ({ user, isCollapsed, toggleCollapse, activeView, setActiveView }) => {
  const { signOut } = useAuth();
  const userName = user?.user_metadata?.full_name || user?.email;
  const userInitial = userName?.charAt(0).toUpperCase() || '?';
  
  return (
    <aside className={`fixed top-0 left-0 h-full bg-white dark:bg-gray-900/50 border-r border-gray-200 dark:border-gray-800 flex flex-col z-40 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        <div className={`flex items-center border-b border-gray-200 dark:border-gray-800 h-20 shrink-0 ${isCollapsed ? 'justify-center' : 'px-6'}`}>
            <button onClick={() => setActiveView('dashboard')} aria-label="Go to dashboard">
                <LogoIcon hideText={isCollapsed} />
            </button>
        </div>
        
        <nav className="flex-grow px-4 py-4 space-y-2 overflow-y-auto">
            {navItems.map(item => (
                 <button 
                    key={item.id} 
                    onClick={() => setActiveView(item.id)}
                    className={`flex items-center gap-4 w-full h-12 rounded-lg transition-colors text-sm font-medium ${activeView === item.id ? 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50'} ${isCollapsed ? 'justify-center' : 'px-4'}`}
                    title={isCollapsed ? item.label : ''}
                    aria-label={item.label}
                >
                    {item.icon}
                    {!isCollapsed && <span>{item.label}</span>}
                </button>
            ))}
        </nav>

        <div className="px-4 py-4 space-y-2 border-t border-gray-200 dark:border-gray-800 shrink-0">
             <div className={`flex items-center gap-3 transition-all ${isCollapsed ? 'justify-center' : 'p-2'}`}>
                <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {userInitial}
                </div>
                {!isCollapsed && (
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{userName}</p>
                    </div>
                )}
                <button onClick={signOut} title="Sign Out" className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors">
                    <LogOutIcon className="w-5 h-5"/>
                </button>
            </div>
            
            <ThemeToggleButton isCollapsed={isCollapsed} />
            
            <button
                onClick={toggleCollapse}
                className={`flex items-center gap-4 w-full h-12 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800/50 transition-colors ${isCollapsed ? 'justify-center' : 'px-4'}`}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
                <ChevronLeftIcon className={`w-6 h-6 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : 'rotate-0'}`} />
                 {!isCollapsed && <span className="text-sm font-medium">Collapse</span>}
            </button>
        </div>
    </aside>
  );
};

export default Sidebar;
