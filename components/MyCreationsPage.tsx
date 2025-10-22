import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { CustomFurnitureDesign, CustomRugDesign, ActiveView } from '../types';
import { SofaIcon, RugIcon } from './icons';
import Button from './Button';

interface MyCreationsPageProps {
    onSetActiveView: (view: ActiveView) => void;
}

const FurnitureDesignCard: React.FC<{ design: CustomFurnitureDesign }> = ({ design }) => {
    // Use lifestyle shot if available, otherwise the first image
    const imageUrl = design.generated_images?.[3] || design.generated_images?.[0];
    return (
        <div className="group relative bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
            <div className="aspect-square w-full overflow-hidden">
                {imageUrl ? (
                    <img src={imageUrl} alt={design.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                    <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <SofaIcon className="w-16 h-16 text-gray-400" />
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{design.name}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 capitalize">{design.furniture_type} &bull; {design.material}</p>
            </div>
        </div>
    );
};

const RugDesignCard: React.FC<{ design: CustomRugDesign }> = ({ design }) => {
    return (
        <div className="group relative bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
            <div className="aspect-square w-full overflow-hidden">
                 {design.generated_pattern_url ? (
                    <img src={design.generated_pattern_url} alt={design.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                    <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <RugIcon className="w-16 h-16 text-gray-400" />
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{design.name}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 capitalize">{design.shape} &bull; {design.material}</p>
            </div>
        </div>
    );
};


const MyCreationsPage: React.FC<MyCreationsPageProps> = ({ onSetActiveView }) => {
    const [furniture, setFurniture] = useState<CustomFurnitureDesign[]>([]);
    const [rugs, setRugs] = useState<CustomRugDesign[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            setLoading(false);
            setError("You must be logged in to view your creations.");
            return;
        };

        const fetchCreations = async () => {
            setLoading(true);
            setError(null);
            try {
                const [furnitureRes, rugsRes] = await Promise.all([
                    supabase.from('custom_furniture_designs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
                    supabase.from('custom_rug_designs').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
                ]);

                if (furnitureRes.error) throw furnitureRes.error;
                if (rugsRes.error) throw rugsRes.error;

                setFurniture(furnitureRes.data || []);
                setRugs(rugsRes.data || []);

            } catch (err: any) {
                setError("Failed to load your creations. " + err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCreations();
    }, [user]);

    const EmptyState: React.FC<{ title: string, cta: string, view: ActiveView }> = ({ title, cta, view }) => (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
            <p>{title}</p>
            <Button variant="secondary" className="mt-4" onClick={() => onSetActiveView(view)}>
                {cta}
            </Button>
        </div>
    );

    return (
        <div className="space-y-12">
            <header>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">My Creations</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">A gallery of your saved AI-generated designs.</p>
            </header>

            {loading && <div className="text-center py-20">Loading your creations...</div>}
            {error && <div className="text-center py-20 text-red-500">{error}</div>}

            {!loading && !error && (
                <>
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Custom Furniture</h2>
                        {furniture.length > 0 ? (
                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {furniture.map(design => <FurnitureDesignCard key={design.id} design={design} />)}
                            </div>
                        ) : (
                           <EmptyState 
                                title="You haven't created any custom furniture yet."
                                cta="Go to Furniture Generator"
                                view="custom-furniture"
                           />
                        )}
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Custom Rugs</h2>
                        {rugs.length > 0 ? (
                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {rugs.map(design => <RugDesignCard key={design.id} design={design} />)}
                            </div>
                        ) : (
                             <EmptyState 
                                title="You haven't created any custom rugs yet."
                                cta="Go to Rug Generator"
                                view="custom-rug"
                           />
                        )}
                    </section>
                </>
            )}
        </div>
    );
};

export default MyCreationsPage;