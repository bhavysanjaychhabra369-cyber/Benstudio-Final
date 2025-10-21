import React, { useState, useCallback, useEffect } from 'react';
import { Project } from '../../types';
import ProjectHeader from './ProjectHeader';
import MoodboardFeature from './MoodboardFeature';
import ProductGrid from './ProductGrid';
import ProjectNav from './ProjectNav';
import ProjectInvoices from './ProjectInvoices';
import ProjectOrders from './ProjectOrders';
import ProjectSummarySales from './ProjectSummarySales';
import ProjectLooksGenerator from './ProjectLooksGenerator';
import ProjectInformationPage from './ProjectInformationPage';
import Project2DLayout from './Project2DLayout';
import { ProjectView } from '../../types';
import { supabase } from '../../lib/supabaseClient';

interface ProjectPageProps {
  project: Project;
  onBack: () => void;
}

const ProjectPage: React.FC<ProjectPageProps> = ({ project: initialProject, onBack }) => {
    const [project, setProject] = useState<Project>(initialProject);
    const [currentView, setCurrentView] = useState<ProjectView>('information');

    const refetchProject = useCallback(async () => {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('id', initialProject.id)
            .single();
        
        if (error) {
            console.error("Error refetching project:", error);
        } else if (data) {
            setProject(data);
        }
    }, [initialProject.id]);

    useEffect(() => {
        setProject(initialProject);
    }, [initialProject]);


    const renderContent = () => {
        switch(currentView) {
            case 'information':
                return <ProjectInformationPage project={project} onProjectUpdate={refetchProject} />;
            case '2d-layout':
                return <Project2DLayout project={project} />;
            case 'moodboard':
                return <MoodboardFeature project={project} />;
            case 'products':
                return <ProductGrid project={project} />;
            case 'invoices':
                return <ProjectInvoices project={project} />;
            case 'orders':
                 return <ProjectOrders project={project} />;
            case 'summary-sales':
                 return <ProjectSummarySales project={project} onProjectUpdate={refetchProject} />;
            case 'looks':
                 return <ProjectLooksGenerator project={project} />;
            default:
                return <ProjectInformationPage project={project} onProjectUpdate={refetchProject} />;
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