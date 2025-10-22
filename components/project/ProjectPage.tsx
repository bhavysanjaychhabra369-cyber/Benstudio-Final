import React, { useState, useCallback, useEffect } from 'react';
import { Project, Product } from '../../types';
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
import ProductCustomizer from './ProductCustomizer';
import ProjectPresentationBuilder from './ProjectPresentationBuilder';

interface ProjectPageProps {
  project: Project;
  onBack: () => void;
}

const ProjectPage: React.FC<ProjectPageProps> = ({ project: initialProject, onBack }) => {
    const [project, setProject] = useState<Project>(initialProject);
    const [currentView, setCurrentView] = useState<ProjectView>('information');
    const [productToCustomize, setProductToCustomize] = useState<Product | null>(null);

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

    const handleStartCustomization = (product: Product) => {
        setProductToCustomize(product);
        setCurrentView('customize-product');
    };

    const handleBackToProducts = () => {
        setProductToCustomize(null);
        setCurrentView('products');
    };


    const renderContent = () => {
        switch(currentView) {
            case 'information':
                return <ProjectInformationPage project={project} onProjectUpdate={refetchProject} />;
            case '2d-layout':
                return <Project2DLayout project={project} />;
            case 'moodboard':
                return <MoodboardFeature project={project} />;
            case 'products':
                return <ProductGrid project={project} onCustomizeProduct={handleStartCustomization} />;
            case 'invoices':
                return <ProjectInvoices project={project} />;
            case 'orders':
                 return <ProjectOrders project={project} />;
            case 'summary-sales':
                 return <ProjectSummarySales project={project} onProjectUpdate={refetchProject} />;
            case 'looks':
                 return <ProjectLooksGenerator project={project} />;
            case 'presentation':
                 return <ProjectPresentationBuilder project={project} />;
            case 'customize-product':
                if (!productToCustomize) {
                    // This should not happen in normal flow, but it's a good fallback.
                    return (
                        <div>
                            <p>Error: No product selected for customization.</p>
                            <button onClick={handleBackToProducts}>Back to Products</button>
                        </div>
                    );
                }
                return (
                    <ProductCustomizer
                        project={project}
                        product={productToCustomize}
                        onBack={handleBackToProducts}
                        onSave={handleBackToProducts}
                    />
                );
            default:
                return <ProjectInformationPage project={project} onProjectUpdate={refetchProject} />;
        }
    }

    return (
        <div className="content-enter-animation">
            <div className="sticky top-0 bg-gray-100 dark:bg-black z-20 -mt-8 pt-8 border-b border-gray-200 dark:border-gray-800">
                <ProjectHeader project={project} onBack={onBack} />
                <ProjectNav currentView={currentView} setCurrentView={setCurrentView} />
            </div>
            <main className="mt-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default ProjectPage;
