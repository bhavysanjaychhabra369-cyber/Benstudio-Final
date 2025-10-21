import React, { useState } from 'react';
import Button from '../Button';
import StepIndicator from './StepIndicator';
import { BedIcon, BuildingIcon, CheckIcon, HomeIcon, RocketLaunchIcon, StoreIcon, XIcon } from '../icons';
import WizardStepLayout from './WizardStepLayout';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

interface NewProjectWizardProps {
    onClose: () => void;
    onProjectCreated: () => void;
}

type ProjectType = "Commercial" | "Residential" | "Shop" | "Hospitality" | null;

const projectTypes = [
    { name: "Commercial" as const, icon: <BuildingIcon /> },
    { name: "Residential" as const, icon: <HomeIcon /> },
    { name: "Shop" as const, icon: <StoreIcon /> },
    { name: "Hospitality" as const, icon: <BedIcon /> },
];

const NewProjectWizard: React.FC<NewProjectWizardProps> = ({ onClose, onProjectCreated }) => {
    const { user } = useAuth();
    const [currentStep, setCurrentStep] = useState(1);
    const [projectData, setProjectData] = useState({
        project_type: null as ProjectType,
        name: '',
        client: '',
        description: '',
        budget: '' as number | '',
        duration: '',
        start_date: '',
        end_date: '',
        goals: '',
    });
    const [animationKey, setAnimationKey] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleNext = () => {
        if (currentStep < totalSteps) {
            setCurrentStep(currentStep + 1);
            setAnimationKey(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
            setAnimationKey(prev => prev + 1);
        }
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setProjectData(prev => ({ 
            ...prev, 
            [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value 
        }));
    };

    const handleTypeSelect = (type: ProjectType) => {
        setProjectData(prev => ({ ...prev, project_type: type }));
    }

    const isNextDisabled = () => {
        switch (currentStep) {
            case 1:
                return projectData.project_type === null;
            case 2:
                return !projectData.name || !projectData.client || !projectData.description;
            case 3:
                return !projectData.budget || !projectData.start_date || !projectData.end_date;
            case 4:
                return false; // Goals step is optional
            default:
                return false;
        }
    }

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setSubmitError(null);

        if (!user) {
            setSubmitError("You must be logged in to create a project.");
            setIsSubmitting(false);
            return;
        }

        const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        // 1. Insert the project and get its ID back
        const { data: newProject, error: projectError } = await supabase.from('projects').insert({
            name: projectData.name,
            client: projectData.client,
            budget: projectData.budget,
            description: projectData.description,
            project_type: projectData.project_type,
            duration: projectData.duration,
            start_date: projectData.start_date,
            end_date: projectData.end_date,
            goals: projectData.goals,
            status: 'In Progress',
            color: randomColor,
            user_id: user.id,
        }).select().single();

        if (projectError || !newProject) {
            setSubmitError(`Failed to create project. (Error: ${projectError?.message}) Please ensure your 'projects' table has the following columns: description, project_type, duration, start_date, end_date, goals.`);
            setIsSubmitting(false);
            return;
        }

        // 2. Seed the default stages for the new project
        const defaultStages = [
            { name: 'Design', color: 'bg-purple-500', order: 1 },
            { name: 'Procurement', color: 'bg-orange-500', order: 2 },
            { name: 'Logistics', color: 'bg-blue-500', order: 3 },
            { name: 'Installation', color: 'bg-green-500', order: 4 },
        ];

        const stageInsertions = defaultStages.map(stage => ({
            ...stage,
            project_id: newProject.id,
        }));

        const { error: stagesError } = await supabase.from('stages').insert(stageInsertions);

        if (stagesError) {
             setSubmitError(`Project created, but failed to add default stages. (Error: ${stagesError.message})`);
             // Still treat as success for now
        }
        
        setIsSubmitting(false);
        onProjectCreated();
        handleNext();
    };

    const totalSteps = 5;

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <WizardStepLayout title="Select Project Type" description="Choose the category that best fits your new project.">
                        <div className="grid grid-cols-2 gap-4 md:gap-6 mt-8">
                            {projectTypes.map(({ name, icon }) => (
                                <button 
                                    key={name} 
                                    onClick={() => handleTypeSelect(name)}
                                    className={`flex flex-col items-center justify-center p-6 md:p-8 border-2 rounded-xl transition-all duration-300 text-center ${projectData.project_type === name ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 bg-white dark:bg-gray-800/50'}`}
                                >
                                    <div className={`mb-3 transition-colors ${projectData.project_type === name ? 'text-indigo-500' : 'text-gray-500 dark:text-gray-400'}`}>{icon}</div>
                                    <p className={`font-semibold transition-colors ${projectData.project_type === name ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>{name}</p>
                                </button>
                            ))}
                        </div>
                    </WizardStepLayout>
                );
            case 2:
                return (
                    <WizardStepLayout title="Basic Information" description="Provide the essential details for your project.">
                         <div className="space-y-6 mt-8 text-left">
                            <InputField label="Project Name" name="name" value={projectData.name} onChange={handleChange} placeholder="e.g., Downtown Office Revamp" />
                            <InputField label="Client Name" name="client" value={projectData.client} onChange={handleChange} placeholder="e.g., John Doe" />
                            <TextareaField label="Project Description" name="description" value={projectData.description} onChange={handleChange} placeholder="Briefly describe the project." />
                        </div>
                    </WizardStepLayout>
                );
            case 3:
                 return (
                    <WizardStepLayout title="Budget & Timeline" description="Define the financial and time constraints.">
                         <div className="space-y-6 mt-8 text-left">
                            <InputField label="Client Budget ($)" name="budget" value={projectData.budget} onChange={handleChange} placeholder="e.g., 50000" type="number" />
                            <InputField label="Duration" name="duration" value={projectData.duration} onChange={handleChange} placeholder="e.g., 4 months" />
                            <div className="grid grid-cols-2 gap-4">
                               <InputField label="Start Date" name="start_date" value={projectData.start_date} onChange={handleChange} type="date" />
                               <InputField label="End Date" name="end_date" value={projectData.end_date} onChange={handleChange} type="date" />
                            </div>
                        </div>
                    </WizardStepLayout>
                );
            case 4:
                return (
                    <WizardStepLayout title="Project Goals" description="What are the key objectives for this project? (Optional)">
                        <div className="mt-8 text-left">
                           <TextareaField label="Goals" name="goals" value={projectData.goals} onChange={handleChange} placeholder="e.g., Increase brand presence, create a functional workspace..." rows={5}/>
                           {submitError && <p className="mt-4 text-sm text-red-500">{submitError}</p>}
                        </div>
                    </WizardStepLayout>
                )
            case 5:
                return (
                    <div className="text-center flex flex-col items-center justify-center h-full py-12">
                        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                            <RocketLaunchIcon className="w-8 h-8 text-green-500"/>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Starting Something Amazing</h2>
                        <p className="mt-3 max-w-md text-gray-500 dark:text-gray-400">
                            Your new project <span className="font-semibold text-indigo-500 dark:text-indigo-400">{projectData.name}</span> has been created. Get ready to bring your vision to life!
                        </p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4" 
            style={{ animation: 'modal-fade-in 0.3s ease-out' }} 
            role="dialog"
            aria-modal="true"
            aria-labelledby="wizard-title"
        >
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div 
                className="relative w-full max-w-2xl bg-gray-50 dark:bg-[#121212] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800"
                style={{ animation: 'modal-content-slide-in 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}
            >
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
                    <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors" aria-label="Close wizard">
                        <XIcon />
                    </button>
                </div>

                <div className="p-8 flex-grow" style={{ minHeight: '400px' }} key={animationKey}>
                    <div style={{ animation: 'step-fade-in 0.5s ease-out forwards' }}>
                         {renderStepContent()}
                    </div>
                </div>

                <div className="p-6 bg-white dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <div>
                        {currentStep > 1 && currentStep < totalSteps && (
                            <Button variant="secondary" onClick={handleBack}>
                                Back
                            </Button>
                        )}
                    </div>
                    <div>
                        {currentStep < totalSteps - 1 && (
                            <Button variant="primary" onClick={handleNext} disabled={isNextDisabled()}>
                                Next
                            </Button>
                        )}
                        {currentStep === totalSteps - 1 && (
                             <Button variant="primary" onClick={handleSubmit} disabled={isNextDisabled() || isSubmitting}>
                                {isSubmitting ? 'Creating...' : 'Create Project'}
                            </Button>
                        )}
                         {currentStep === totalSteps && (
                             <Button variant="primary" onClick={onClose}>
                                Finish
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, name, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{label}</label>
        <input
            id={name}
            name={name}
            className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            {...props}
        />
    </div>
);

const TextareaField: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, name, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{label}</label>
        <textarea
            id={name}
            name={name}
            rows={3}
            className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            {...props}
        />
    </div>
);

export default NewProjectWizard;