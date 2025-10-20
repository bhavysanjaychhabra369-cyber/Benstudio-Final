import React, { useState } from 'react';
import Button from '../Button';
import StepIndicator from './StepIndicator';
import { BedIcon, BuildingIcon, CheckIcon, HomeIcon, RocketLaunchIcon, StoreIcon, XIcon } from '../icons';
import WizardStepLayout from './WizardStepLayout';
import { useTheme } from '../ThemeProvider';

interface NewProjectWizardProps {
    onClose: () => void;
}

type ProjectType = "Commercial" | "Residential" | "Shop" | "Hospitality" | null;

const projectTypes = [
    { name: "Commercial" as const, icon: <BuildingIcon /> },
    { name: "Residential" as const, icon: <HomeIcon /> },
    { name: "Shop" as const, icon: <StoreIcon /> },
    { name: "Hospitality" as const, icon: <BedIcon /> },
];

const NewProjectWizard: React.FC<NewProjectWizardProps> = ({ onClose }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [projectData, setProjectData] = useState({
        type: null as ProjectType,
        name: '',
        client: '',
        budget: '',
        scope: '',
    });
    const [animationKey, setAnimationKey] = useState(0);
    const { theme } = useTheme();
    const totalSteps = 4;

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
        const { name, value } = e.target;
        setProjectData(prev => ({ ...prev, [name]: value }));
    };

    const handleTypeSelect = (type: ProjectType) => {
        setProjectData(prev => ({ ...prev, type }));
    }

    const isNextDisabled = () => {
        switch (currentStep) {
            case 1:
                return projectData.type === null;
            case 2:
                return !projectData.name || !projectData.client || !projectData.budget;
            case 3:
                return !projectData.scope;
            default:
                return false;
        }
    }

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
                                    className={`flex flex-col items-center justify-center p-6 md:p-8 border-2 rounded-xl transition-all duration-300 text-center ${projectData.type === name ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 bg-white dark:bg-gray-800/50'}`}
                                >
                                    <div className={`mb-3 transition-colors ${projectData.type === name ? 'text-indigo-500' : 'text-gray-500 dark:text-gray-400'}`}>{icon}</div>
                                    <p className={`font-semibold transition-colors ${projectData.type === name ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>{name}</p>
                                </button>
                            ))}
                        </div>
                    </WizardStepLayout>
                );
            case 2:
                return (
                    <WizardStepLayout title="Project Details" description="Provide the essential details for your project.">
                         <div className="space-y-6 mt-8">
                            <InputField label="Project Name" name="name" value={projectData.name} onChange={handleChange} placeholder="e.g., Downtown Office Revamp" />
                            <InputField label="Client Name" name="client" value={projectData.client} onChange={handleChange} placeholder="e.g., John Doe" />
                            <InputField label="Client Budget ($)" name="budget" value={projectData.budget} onChange={handleChange} placeholder="e.g., 50000" type="number" />
                        </div>
                    </WizardStepLayout>
                );
            case 3:
                 return (
                    <WizardStepLayout title="Scope and Goals" description="Briefly describe the project's objectives and what you aim to achieve.">
                         <div className="mt-8">
                             <label htmlFor="scope" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Scope</label>
                             <textarea
                                name="scope"
                                id="scope"
                                value={projectData.scope}
                                onChange={handleChange}
                                rows={6}
                                placeholder="Describe the project goals, key deliverables, and any specific requirements..."
                                className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            />
                        </div>
                    </WizardStepLayout>
                );
            case 4:
                return (
                    <div className="text-center flex flex-col items-center justify-center h-full py-12">
                        {/* FIX: Removed stale comments as the icon styling was already applied. */}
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
                        {currentStep < totalSteps -1 && (
                            <Button variant="primary" onClick={handleNext} disabled={isNextDisabled()}>
                                Next
                            </Button>
                        )}
                        {currentStep === totalSteps - 1 && (
                             <Button variant="primary" onClick={handleNext} disabled={isNextDisabled()}>
                                Create Project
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


export default NewProjectWizard;