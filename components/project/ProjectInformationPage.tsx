import React, { useState, useEffect } from 'react';
import { Project } from '../../types';
import Button from '../Button';
import { supabase } from '../../lib/supabaseClient';

interface ProjectInformationPageProps {
    project: Project;
    onProjectUpdate: () => void;
}

const Card: React.FC<{ children: React.ReactNode, className?: string, title: string }> = ({ children, className, title }) => (
  <div className={`bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl ${className || ''}`}>
    <div className="p-4 border-b border-gray-200 dark:border-gray-800">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
    </div>
    <div className="p-6">
      {children}
    </div>
  </div>
);

const InfoPair: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="mt-1 text-gray-900 dark:text-white">{children}</dd>
  </div>
);

const statusClasses: { [key in Project['status']]: string } = {
    'In Progress': 'bg-blue-500/10 text-blue-500',
    'Completed': 'bg-green-500/10 text-green-500',
    'On Hold': 'bg-yellow-500/10 text-yellow-500',
};

const formatCurrency = (amount?: number) => {
    if (amount === undefined || amount === null) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(`${dateString}T00:00:00`);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
};

const ProjectInformationPage: React.FC<ProjectInformationPageProps> = ({ project, onProjectUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [projectData, setProjectData] = useState(project);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setProjectData(project);
    }, [project]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setProjectData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setIsLoading(true);
        const { error } = await supabase
            .from('projects')
            .update({
                name: projectData.name,
                client: projectData.client,
                project_type: projectData.project_type,
                status: projectData.status,
                description: projectData.description,
                budget: projectData.budget,
                duration: projectData.duration,
                start_date: projectData.start_date,
                end_date: projectData.end_date,
                goals: projectData.goals,
            })
            .eq('id', project.id);
        
        if (error) {
            console.error("Failed to save project", error);
            alert("Failed to save changes.");
        } else {
            await onProjectUpdate();
            setIsEditing(false);
        }
        setIsLoading(false);
    };

    const InputField: React.FC<{ label: string; name: keyof Project; value?: string | number }> = ({ label, name, value }) => (
        <InfoPair label={label}>
            <input name={name} value={value || ''} onChange={handleChange} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
        </InfoPair>
    );
    
    return (
        <div className="space-y-6">
            <div className="flex justify-end gap-2">
                {isEditing ? (
                    <>
                        <Button variant="secondary" onClick={() => { setIsEditing(false); setProjectData(project); }}>Cancel</Button>
                        <Button variant="primary" onClick={handleSave} disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Changes'}</Button>
                    </>
                ) : (
                    <Button variant="primary" onClick={() => setIsEditing(true)}>Edit Information</Button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2" title="Project Details">
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                        {isEditing ? (
                            <>
                                <InputField label="Project Name" name="name" value={projectData.name} />
                                <InputField label="Client" name="client" value={projectData.client} />
                                <InfoPair label="Project Type">
                                    <input name="project_type" value={projectData.project_type || ''} onChange={handleChange} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
                                </InfoPair>
                                <InfoPair label="Status">
                                    <select name="status" value={projectData.status} onChange={handleChange} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500">
                                        <option>In Progress</option>
                                        <option>Completed</option>
                                        <option>On Hold</option>
                                    </select>
                                </InfoPair>
                                <div className="md:col-span-2">
                                    <InfoPair label="Description">
                                        <textarea name="description" value={projectData.description || ''} onChange={handleChange} rows={3} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
                                    </InfoPair>
                                </div>
                            </>
                        ) : (
                             <>
                                <InfoPair label="Project Name"><span className="font-semibold text-base">{project.name}</span></InfoPair>
                                <InfoPair label="Client"><span className="font-semibold text-base">{project.client}</span></InfoPair>
                                <InfoPair label="Project Type"><span className="capitalize">{project.project_type}</span></InfoPair>
                                <InfoPair label="Status"><span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${statusClasses[project.status]}`}>{project.status}</span></InfoPair>
                                <div className="md:col-span-2"><InfoPair label="Description"><p className="text-sm leading-relaxed">{project.description || 'N/A'}</p></InfoPair></div>
                            </>
                        )}
                    </dl>
                </Card>

                <Card title="Timeline & Budget">
                    <dl className="space-y-6">
                         {isEditing ? (
                             <>
                                <InfoPair label="Budget">
                                     <input type="number" name="budget" value={projectData.budget || ''} onChange={handleChange} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
                                </InfoPair>
                                <InputField label="Duration" name="duration" value={projectData.duration} />
                                <InfoPair label="Start Date">
                                    <input type="date" name="start_date" value={projectData.start_date || ''} onChange={handleChange} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
                                </InfoPair>
                                <InfoPair label="End Date">
                                     <input type="date" name="end_date" value={projectData.end_date || ''} onChange={handleChange} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
                                </InfoPair>
                             </>
                         ) : (
                             <>
                                <InfoPair label="Budget">{formatCurrency(project.budget)}</InfoPair>
                                <InfoPair label="Duration">{project.duration}</InfoPair>
                                <InfoPair label="Start Date">{formatDate(project.start_date)}</InfoPair>
                                <InfoPair label="End Date">{formatDate(project.end_date)}</InfoPair>
                            </>
                         )}
                    </dl>
                </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <Card className="lg:col-span-3" title="Project Goals">
                    {isEditing ? (
                        <textarea name="goals" value={projectData.goals || ''} onChange={handleChange} rows={4} className="w-full p-1 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500" />
                    ) : (
                        <p className="text-gray-700 dark:text-gray-300">{project.goals || 'No goals have been defined for this project yet.'}</p>
                    )}
                </Card>
            </div>

            <div className="pt-4 text-xs text-center text-gray-400 dark:text-gray-500">
                <span>Created: {formatDate(project.created_at)}</span> &bull; <span>Last Updated: {formatDate(project.updated_at || project.created_at)}</span>
            </div>
        </div>
    );
};

export default ProjectInformationPage;