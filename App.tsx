import React, { useState } from 'react';
import { ThemeProvider } from './components/ThemeProvider';
import Dashboard from './components/Dashboard';
import ProjectPage from './components/project/ProjectPage';
import Sidebar from './components/Sidebar';
import CataloguePage from './components/CataloguePage';
import OrdersPage from './components/OrdersPage';
import BulkOrderingPage from './components/BulkOrderingPage';
import CustomFurnitureGenerator from './components/CustomFurnitureGenerator';
import CustomRugGenerator from './components/CustomRugGenerator';
import CustomizeExistingFurniture from './components/CustomizeExistingFurniture';
import AllProjectsPage from './components/AllProjectsPage';
import NewProjectWizard from './components/wizards/NewProjectWizard';
import LeadsPage from './components/LeadsPage';
import ProfilePage from './components/ProfilePage';
import WelcomePage from './components/WelcomePage';
import RoomPlannerPage from './components/RoomPlannerPage';
import BentCustomsPage from './components/BentCustomsPage';
import BentPageLoader from './components/BentPageLoader';
import FindDesignersPage from './components/FindDesignersPage';
import DesignerProfilePage from './components/DesignerProfilePage';
import AIRoomGeneratorPage from './components/AIRoomGeneratorPage';
import AIRoomGeneratorLoader from './components/AIRoomGeneratorLoader';
import RemixPage from './components/RemixPage';
import MyCreationsPage from './components/MyCreationsPage';
import { Project, ActiveView, Designer } from './types';
import { useAuth } from './contexts/AuthContext';
import AuthPage from './components/auth/AuthPage';
import LogoIcon from './components/icons/LogoIcon';
import OnboardingWizard from './components/onboarding/OnboardingWizard';


const App: React.FC = () => {
  const { session, user, loading, refreshUserSession } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedDesigner, setSelectedDesigner] = useState<Designer | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showBentLoader, setShowBentLoader] = useState(false);
  const [showRoomGenLoader, setShowRoomGenLoader] = useState(false);
  const [refreshProjectsKey, setRefreshProjectsKey] = useState(0);

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
  };

  const handleSelectDesigner = (designer: Designer) => {
    setSelectedDesigner(designer);
    setActiveView('find-designers'); // Ensure view is correct
  };

  const handleBackToDashboard = () => {
    setSelectedProject(null);
    setActiveView('dashboard');
  };

  const handleBackToFinder = () => {
    setSelectedDesigner(null);
    setActiveView('find-designers');
  };
  
  const handleSetActiveView = (view: ActiveView) => {
    setSelectedProject(null);
    setSelectedDesigner(null);
    if (view === 'bent-customs' && activeView !== 'bent-customs') {
        setShowBentLoader(true);
        setTimeout(() => {
            setShowBentLoader(false);
            setActiveView(view);
        }, 4000);
    } else if (view === 'ai-room-generator' && activeView !== 'ai-room-generator') {
        setShowRoomGenLoader(true);
        setTimeout(() => {
            setShowRoomGenLoader(false);
            setActiveView(view);
        }, 4000);
    } else {
        setActiveView(view);
    }
  }

  const handleEnterStudio = () => {
    setShowWelcome(false);
  }
  
  const handleOnboardingComplete = async () => {
    await refreshUserSession();
  };

  const handleProjectCreated = () => {
    setRefreshProjectsKey(prev => prev + 1);
  };

  const renderContent = () => {
      if (selectedProject) {
          return <ProjectPage project={selectedProject} onBack={handleBackToDashboard} />;
      }
      if (activeView === 'find-designers' && selectedDesigner) {
          return <DesignerProfilePage designer={selectedDesigner} onBack={handleBackToFinder} />;
      }
      switch (activeView) {
          case 'dashboard':
              return <Dashboard user={user} onSelectProject={handleSelectProject} onSetActiveView={handleSetActiveView} onNewProject={() => setIsWizardOpen(true)} refreshKey={refreshProjectsKey} />;
          case 'projects':
              return <AllProjectsPage onSelectProject={handleSelectProject} onNewProject={() => setIsWizardOpen(true)} refreshKey={refreshProjectsKey} />;
          case 'my-creations':
              return <MyCreationsPage onSetActiveView={handleSetActiveView} />;
          case 'catalogue':
              return <CataloguePage />;
          case 'orders':
              return <OrdersPage />;
          case 'leads':
              return <LeadsPage />;
          case 'profile':
              return <ProfilePage />;
          case 'find-designers':
              return <FindDesignersPage onSelectDesigner={handleSelectDesigner} />;
          case 'bent-customs':
              return <BentCustomsPage onSetActiveView={handleSetActiveView} />;
          case 'bulk-ordering':
              return <BulkOrderingPage />;
          case 'custom-furniture':
              return <CustomFurnitureGenerator />;
          case 'custom-rug':
              return <CustomRugGenerator />;
          case 'customize-existing':
              return <CustomizeExistingFurniture />;
          case 'room-planner':
              return <RoomPlannerPage />;
          case 'ai-room-generator':
              return <AIRoomGeneratorPage />;
          case 'remix':
              return <RemixPage />;
          default:
              return <Dashboard user={user} onSelectProject={handleSelectProject} onSetActiveView={handleSetActiveView} onNewProject={() => setIsWizardOpen(true)} refreshKey={refreshProjectsKey} />;
      }
  };

  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-black animated-gradient-bg">
            <div className="content-enter-animation">
                <LogoIcon />
            </div>
        </div>
    );
  }

  if (showWelcome) {
    return <WelcomePage onEnter={handleEnterStudio} />;
  }

  if (!session) {
    return <AuthPage />;
  }
  
  if (session && !user?.user_metadata?.onboarding_complete) {
    return <OnboardingWizard onComplete={handleOnboardingComplete} />;
  }

  return (
    <ThemeProvider>
      <div className="bg-gray-100 dark:bg-black min-h-screen text-gray-900 dark:text-gray-100 transition-colors duration-300 flex">
        <Sidebar 
            user={user}
            isCollapsed={isSidebarCollapsed} 
            toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            activeView={activeView}
            setActiveView={handleSetActiveView}
        />
        <div className={`flex-1 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'ml-20' : 'ml-64'} flex flex-col`}>
            <main className="flex-1 overflow-y-auto">
                <div 
                  key={activeView + (selectedProject?.name || '') + (selectedDesigner?.id || '')}
                  className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full ${!selectedProject ? 'content-enter-animation' : ''}`}
                >
                    {renderContent()}
                </div>
            </main>
        </div>
        {isWizardOpen && <NewProjectWizard onClose={() => setIsWizardOpen(false)} onProjectCreated={handleProjectCreated} />}
        {showBentLoader && <BentPageLoader />}
        {showRoomGenLoader && <AIRoomGeneratorLoader />}
      </div>
    </ThemeProvider>
  );
};

export default App;
