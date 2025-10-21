import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import LogoIcon from '../icons/LogoIcon';

const AuthPage: React.FC = () => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                setMessage('Check your email for the confirmation link!');
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-black text-white overflow-hidden vignette">
            <div className="absolute inset-0 animated-gradient-bg"></div>
            <div className="relative z-10 flex flex-col items-center w-full max-w-md p-8">
                <div className="text-center mb-8 content-enter-animation">
                    <LogoIcon />
                </div>

                <div className="w-full bg-black/30 backdrop-blur-lg border border-white/10 rounded-2xl p-8 shadow-2xl content-enter-animation animation-delay-200">
                    <h1 className="text-2xl font-bold text-center mb-2">
                        {isSignUp ? 'Create an Account' : 'Welcome Back'}
                    </h1>
                    <p className="text-center text-white/60 mb-6">
                        {isSignUp ? 'Join the future of design.' : 'Sign in to access your studio.'}
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="sr-only">Email</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="sr-only">Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-8 py-3 rounded-lg font-semibold bg-white text-black transition-all duration-300 hover:bg-gray-200 disabled:bg-gray-400 active:scale-95 flex items-center justify-center"
                        >
                            {loading ? (
                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (isSignUp ? 'Sign Up' : 'Sign In')}
                        </button>
                    </form>

                    {error && <p className="mt-4 text-center text-sm text-red-400">{error}</p>}
                    {message && <p className="mt-4 text-center text-sm text-green-400">{message}</p>}

                    <div className="mt-6 text-center">
                        <button onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null); }} className="text-sm text-white/60 hover:text-white transition-colors">
                            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
