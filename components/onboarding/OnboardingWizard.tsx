import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import LogoIcon from '../icons/LogoIcon';
import { BuildingIcon, PaletteIcon, BriefcaseIcon, BookOpenIcon, CheckIcon } from '../icons';

interface OnboardingWizardProps {
    onComplete: () => void;
}

type Role = 'Architect' | 'Interior Designer' | 'Entrepreneur' | 'Student';

const roles: { name: Role; icon: React.ReactNode }[] = [
    { name: 'Architect', icon: <BuildingIcon className="w-8 h-8" /> },
    { name: 'Interior Designer', icon: <PaletteIcon className="w-8 h-8" /> },
    { name: 'Entrepreneur', icon: <BriefcaseIcon className="w-8 h-8" /> },
    { name: 'Student', icon: <BookOpenIcon className="w-8 h-8" /> },
];

const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete }) => {
    const { user } = useAuth();
    const [step, setStep] = useState(1);
    const [fullName, setFullName] = useState('');
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleNext = () => {
        if (step === 1 && fullName.trim()) {
            setStep(2);
        }
    };

    const handleFinish = async () => {
        if (!selectedRole || !user) return;
        setLoading(true);
        setError(null);
        try {
            const { error } = await supabase.auth.updateUser({
                data: {
                    full_name: fullName,
                    role: selectedRole,
                    onboarding_complete: true,
                },
            });
            if (error) throw error;
            onComplete();
        } catch (err: any) {
            setError('Failed to save your information. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="text-center w-full max-w-sm">
                        <h1 className="text-3xl font-bold mb-2">Welcome to Bent Studio</h1>
                        <p className="text-white/70 mb-8">Let's get your profile set up. What should we call you?</p>
                        <form onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                className="w-full text-center text-lg px-4 py-3 bg-white/10 border border-white/20 rounded-lg placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                            />
                            <button
                                type="submit"
                                disabled={!fullName.trim()}
                                className="w-full mt-6 px-8 py-3 rounded-lg font-semibold bg-white text-black transition-all duration-300 hover:bg-gray-200 disabled:bg-gray-400 disabled:cursor-not-allowed active:scale-95"
                            >
                                Continue
                            </button>
                        </form>
                    </div>
                );
            case 2:
                return (
                    <div className="text-center w-full max-w-lg">
                        <h1 className="text-3xl font-bold mb-2">What defines you best, {fullName.split(' ')[0]}?</h1>
                        <p className="text-white/70 mb-8">This will help us tailor your experience.</p>
                        <div className="grid grid-cols-2 gap-4">
                            {roles.map(({ name, icon }) => (
                                <button
                                    key={name}
                                    onClick={() => setSelectedRole(name)}
                                    className={`flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all duration-200 ${selectedRole === name ? 'border-white bg-white/20' : 'border-white/20 hover:bg-white/10'}`}
                                >
                                    <div className="mb-2">{icon}</div>
                                    <p className="font-semibold">{name}</p>
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={handleFinish}
                            disabled={!selectedRole || loading}
                            className="w-full mt-6 px-8 py-3 rounded-lg font-semibold bg-white text-black transition-all duration-300 hover:bg-gray-200 disabled:bg-gray-400 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center"
                        >
                            {loading ? 'Saving...' : 'Finish Setup'}
                        </button>
                    </div>
                );
            default: return null;
        }
    }

    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-black text-white overflow-hidden vignette">
            <div className="absolute inset-0 animated-gradient-bg"></div>
            <div className="absolute top-8">
                 <LogoIcon />
            </div>
            <div className="relative z-10 flex flex-col items-center w-full p-8 content-enter-animation">
                {renderStep()}
                {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
            </div>
        </div>
    );
};

export default OnboardingWizard;