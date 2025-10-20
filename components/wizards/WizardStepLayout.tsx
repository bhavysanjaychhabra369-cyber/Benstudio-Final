import React from 'react';

interface WizardStepLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

const WizardStepLayout: React.FC<WizardStepLayoutProps> = ({ title, description, children }) => {
  return (
    <div className="max-w-md mx-auto text-center">
      <h2 id="wizard-title" className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h2>
      <p className="mt-2 text-gray-500 dark:text-gray-400">{description}</p>
      {children}
    </div>
  );
};

export default WizardStepLayout;
