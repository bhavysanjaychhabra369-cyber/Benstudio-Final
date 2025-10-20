import React, { useState } from 'react';
import { Project } from '../../types';
import ProjectHeader from './ProjectHeader';
import ProjectOverview from './ProjectOverview';
import MoodboardFeature from './MoodboardFeature';
import ProductGrid from './ProductGrid';
import ProjectNav from './ProjectNav';
import ProjectTimeline from './ProjectTimeline';
import ProjectInvoices from './ProjectInvoices';
import ProjectOrders from './ProjectOrders';
import ProjectSummarySales from './ProjectSummarySales';
import ProjectLooksGenerator from './ProjectLooksGenerator';

interface ProjectPageProps {
  project: Project;
  onBack: () => void;
}

export type ProjectView = 'overview' | 'timeline' | 'moodboard' | 'products' | 'invoices' | 'orders' | 'summary-sales' | 'looks';

const ProjectPage: React.FC<ProjectPageProps> = ({ project, onBack }) => {
    const [currentView, setCurrentView] = useState<ProjectView>('overview');

    const renderContent = () => {
        switch(currentView) {
            case 'overview':
                return <ProjectOverview project={project} />;
            case 'timeline':
                return <ProjectTimeline />;
            case 'moodboard':
                return <MoodboardFeature />;
            case 'products':
                return <ProductGrid project={project} />;
            case 'invoices':
                return <ProjectInvoices project={project} />;
            case 'orders':
                 return <ProjectOrders project={project} />;
            case 'summary-sales':
                 return <ProjectSummarySales project={project} />;
            case 'looks':
                 return <ProjectLooksGenerator project={project} />;
            default:
                return <ProjectOverview project={project} />;
        }
    }

    return (
        <div>
            <ProjectHeader project={project} onBack={onBack} />
            <ProjectNav currentView={currentView} setCurrentView={setCurrentView} />
            <main className="mt-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default ProjectPage;