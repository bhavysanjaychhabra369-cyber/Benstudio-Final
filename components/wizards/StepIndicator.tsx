import React from 'react';
import { CheckIcon } from '../icons';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

const steps = ["Project Type", "Details", "Scope", "Finish"];

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, totalSteps }) => {
  return (
    <div className="flex items-center space-x-4">
      {steps.slice(0, totalSteps).map((label, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;

        return (
          <div key={stepNumber} className="flex items-center space-x-2">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ${
                isActive
                  ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/30'
                  : isCompleted
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              }`}
            >
              {isCompleted ? <CheckIcon className="w-5 h-5" /> : stepNumber}
            </div>
            <span
              className={`font-medium hidden sm:inline transition-colors ${
                isActive ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default StepIndicator;
