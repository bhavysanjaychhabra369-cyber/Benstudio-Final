import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Button from './Button';
import { Project, Portfolio, Lead } from '../types';
import { PlusIcon, GripVerticalIcon, Trash2Icon, ImageIcon, PortfolioIcon, ArrowLeftIcon, StarIcon, CheckIcon, UploadIcon, XIcon } from './icons';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';


// Helper function to reorder a list
const reorder = (list: any[], startIndex: number, endIndex: number): any[] => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
};


const EditableField: React.FC<{label: string, value: string, onChange: (value: string) => void, placeholder: string, type?: 'input' | 'textarea'}> = ({label, value, onChange, placeholder, type = 'input'}) => (
    <div>
        <label className="text-sm font-semibold text-gray-500 dark:text-gray-400">{label}</label>
        {type === 'input' ? (
            <input 
                type="text" 
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-200 dark:border-gray-700 focus:outline-none focus:border-indigo-500 transition-colors"
            />
        ) : (
            <textarea 
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                rows={5}
                className="w-full mt-1 p-2 bg-transparent border-b-2 border-gray-200 dark:border-gray-700 focus:outline-none focus:border-indigo-500 transition-colors leading-relaxed"
            />
        )}
    </div>
);

const TagInput: React.FC<{label: string, tags: string[], setTags: (tags: string[]) => void}> = ({label, tags, setTags}) => {
    const [inputValue, setInputValue] = useState('');
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            e.preventDefault();
            if (!tags.includes(inputValue.trim())) {
                setTags([...tags, inputValue.trim()]);
            }
            setInputValue('');
        }
    };
    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    return (
        <div>
             <label className="text-sm font-semibold text-gray-500 dark:text-gray-400">{label}</label>
             <div className="flex flex-wrap gap-2 mt-2">
                {tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full">
                        {tag}
                        <button onClick={() => removeTag(tag)} className="ml-1 text-gray-500 hover:text-gray-800 dark:hover:text-white">&times;</button>
                    </span>
                ))}
            </div>
            <input 
                type="text" 
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type & press Enter to add..."
                className="w-full mt-2 p-2 bg-transparent border-b-2 border-gray-200 dark:border-gray-700 focus:outline-none focus:border-indigo-500 transition-colors"
            />
        </div>
    );
};

const ContactModal: React.FC<{ designerId: string, onClose: () => void }> = ({ designerId, onClose }) => {
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        const { error: insertError } = await supabase.from('leads').insert({
            designer_id: designerId,
            ...formData,
        });
        setIsSubmitting(false);
        if (insertError) {
            setError('Failed to send message. Please try again.');
            console.error(insertError);
        } else {
            setSuccess(true);
        }
    };

    return (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl">
                 <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"><XIcon /></button>
                {success ? (
                    <div className="p-8 text-center">
                        <CheckIcon className="w-12 h-12 mx-auto mb-4 text-green-500" />
                        <h2 className="text-2xl font-bold">Message Sent!</h2>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">The designer will get back to you shortly.</p>
                        <Button onClick={onClose} className="mt-6">Close</Button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-4">Contact Designer</h2>
                            <div className="space-y-4">
                                <InputField label="Your Name" name="name" value={formData.name} onChange={handleChange} required/>
                                <InputField label="Your Email" name="email" type="email" value={formData.email} onChange={handleChange} required/>
                                <InputField label="Your Phone (Optional)" name="phone" type="tel" value={formData.phone} onChange={handleChange} />
                                <TextareaField label="Message" name="message" value={formData.message} onChange={handleChange} rows={4} required />
                            </div>
                        </div>
                        <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-b-xl flex justify-end items-center gap-4">
                            {error && <p className="text-sm text-red-500">{error}</p>}
                            <Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Send Message'}</Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};


const PortfolioEditorPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { user } = useAuth();
    const [portfolio, setPortfolio] = useState<Partial<Portfolio>>({});
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPreview, setIsPreview] = useState(false);
    const [isContactOpen, setIsContactOpen] = useState(false);
    const imageUploadRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchPortfolio = async () => {
            if (!user) return;
            setLoading(true);
            try {
                // Fetch portfolio, if it exists
                const { data: portfolioData, error: portfolioError } = await supabase
                    .from('portfolios')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                
                if (portfolioError && portfolioError.code !== 'PGRST116') throw portfolioError; // Ignore "no rows found"

                if (portfolioData) {
                    setPortfolio(portfolioData);
                } else {
                    // If no portfolio, pre-fill from profile
                    const { data: profileData, error: profileError } = await supabase
                        .from('profiles')
                        .select('full_name, Designation')
                        .eq('id', user.id)
                        .single();
                    if (profileError) throw profileError;

                    setPortfolio({
                        id: user.id,
                        name: profileData?.full_name || '',
                        specialty: profileData?.Designation || '',
                        location: '',
                        about: '',
                        tags: [],
                        services: [],
                        portfolio_images: []
                    });
                }
            } catch (err: any) {
                setError("Failed to load portfolio data. " + err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPortfolio();
    }, [user]);

    const handlePortfolioChange = (field: keyof Portfolio, value: any) => {
        setPortfolio(prev => ({ ...prev, [field]: value }));
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        // FIX: Replaced `Array.from` with a standard loop to prevent potential type inference issues where `file` becomes `unknown`.
        if (!e.target.files || !user) return;
        
        const fileList = e.target.files;
        const files: File[] = [];
        for (let i = 0; i < fileList.length; i++) {
            const file = fileList.item(i);
            if (file) {
                files.push(file);
            }
        }
        if (files.length === 0) return;

        // Add loading placeholders
        const placeholders = files.map(file => URL.createObjectURL(file));
        const originalImages = portfolio.portfolio_images || [];
        handlePortfolioChange('portfolio_images', [...originalImages, ...placeholders]);

        const uploadedUrls = [];
        try {
            for (const file of files) {
                const filePath = `${user.id}/${Date.now()}_${file.name}`;
                const { error: uploadError } = await supabase.storage.from('portfolio-images').upload(filePath, file);
                if (uploadError) throw uploadError;
                const { data } = supabase.storage.from('portfolio-images').getPublicUrl(filePath);
                uploadedUrls.push(data.publicUrl);
            }
             handlePortfolioChange('portfolio_images', [...originalImages, ...uploadedUrls]);
        } catch(err: any) {
            setError("Image upload failed: " + err.message);
            handlePortfolioChange('portfolio_images', originalImages); // Rollback
        }
    };
    
    const handleRemoveImage = (imageUrl: string) => {
        handlePortfolioChange('portfolio_images', (portfolio.portfolio_images || []).filter(img => img !== imageUrl));
    };

    const handleSave = async () => {
        if (!user) return;
        setIsSaving(true);
        setError(null);
        try {
            const { error: saveError } = await supabase.from('portfolios').upsert({
                ...portfolio,
                id: user.id,
                updated_at: new Date().toISOString()
            });
            if (saveError) throw saveError;
            alert('Portfolio saved!');
        } catch (err: any) {
            setError("Failed to save portfolio: " + err.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div>Loading Portfolio...</div>;

    const portfolioViewData = {
        id: portfolio.id || '',
        name: portfolio.name || 'Your Name',
        avatar: user?.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURI(portfolio.name || 'A')}`,
        specialty: portfolio.specialty || 'Your Specialty',
        location: portfolio.location || 'Your Location',
        tags: portfolio.tags || [],
        about: portfolio.about || 'A short bio about you and your work.',
        portfolioImages: portfolio.portfolio_images || [],
        services: portfolio.services || [],
        reviews: [] // Reviews are not part of this model for now
    };
    
    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                 <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to Profile
                </button>
                 <div className="flex items-center gap-4">
                    <label className="flex items-center cursor-pointer">
                        <span className="mr-3 text-sm font-medium">Edit</span>
                        <div className="relative">
                            <input type="checkbox" checked={isPreview} onChange={() => setIsPreview(!isPreview)} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </div>
                        <span className="ml-3 text-sm font-medium">Preview</span>
                    </label>
                    <Button variant="primary" onClick={handleSave} disabled={isSaving || isPreview}>{isSaving ? 'Saving...' : 'Save Portfolio'}</Button>
                </div>
            </header>

            {error && <p className="text-red-500 p-3 bg-red-100 dark:bg-red-900/50 rounded-lg">{error}</p>}
            
            {isPreview ? (
                <>
                    <DesignerProfilePage designer={portfolioViewData} onBack={onBack} />
                    <div className="fixed bottom-10 right-10 z-20">
                         <Button onClick={() => setIsContactOpen(true)}>Contact {portfolio.name?.split(' ')[0]}</Button>
                    </div>
                    {isContactOpen && <ContactModal designerId={user!.id} onClose={() => setIsContactOpen(false)} />}
                </>
            ) : (
                <div className="space-y-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1 space-y-4">
                             <EditableField label="Full Name" value={portfolio.name || ''} onChange={val => handlePortfolioChange('name', val)} placeholder="Your Name" />
                             <EditableField label="Specialty" value={portfolio.specialty || ''} onChange={val => handlePortfolioChange('specialty', val)} placeholder="e.g. Interior Designer" />
                             <EditableField label="Location" value={portfolio.location || ''} onChange={val => handlePortfolioChange('location', val)} placeholder="e.g. New York, NY" />
                        </div>
                        <div className="lg:col-span-2">
                             <EditableField label="About Me" value={portfolio.about || ''} onChange={val => handlePortfolioChange('about', val)} placeholder="Write a short bio..." type="textarea" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                         <TagInput label="Skill Tags" tags={portfolio.tags || []} setTags={tags => handlePortfolioChange('tags', tags)} />
                         <TagInput label="Services Offered" tags={portfolio.services || []} setTags={services => handlePortfolioChange('services', services)} />
                    </div>
                    <div>
                         <h2 className="text-2xl font-bold mb-4">Portfolio Images</h2>
                         <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Add, remove, and upload your best work. Image reordering is temporarily disabled.</p>
                         <div className="flex flex-wrap gap-4">
                            {(portfolio.portfolio_images || []).map((img) => (
                                <div key={img} className="relative w-48 h-48">
                                    <img src={img} alt="Portfolio image" className="w-full h-full object-cover rounded-lg shadow-md" />
                                    <button onClick={() => handleRemoveImage(img)} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"><Trash2Icon className="w-4 h-4"/></button>
                                </div>
                            ))}
                            <button onClick={() => imageUploadRef.current?.click()} className="w-48 h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-gray-500 hover:border-indigo-500 hover:text-indigo-500">
                                <UploadIcon className="w-8 h-8 mb-2" />
                                <span>Upload Images</span>
                            </button>
                            <input type="file" ref={imageUploadRef} onChange={handleImageUpload} multiple accept="image/*" className="hidden"/>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};


const ProfilePage: React.FC = () => {
    const { user } = useAuth();
    const [isBuildingPortfolio, setIsBuildingPortfolio] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Profile state
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('');
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [notifications, setNotifications] = useState({
        email: true,
        push: false,
        newsletter: true
    });

    const avatarInputRef = useRef<HTMLInputElement>(null);

    const getProfile = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        setError(null);
        try {
            const { data, error, status } = await supabase
                .from('profiles')
                .select(`full_name, Designation, avatar_url, notification_preferences`)
                .eq('id', user.id)
                .single();

            if (error && status !== 406) {
                throw error;
            }

            if (data) {
                setFullName(data.full_name || user.user_metadata.full_name || '');
                setRole(data.Designation || user.user_metadata.role || 'Designer');
                setAvatarUrl(data.avatar_url);
                if (data.notification_preferences) {
                    setNotifications(data.notification_preferences);
                }
            } else {
                 setError("Could not find your profile. Please run the SQL setup script provided in the instructions.");
            }
        } catch (error: any) {
            setError("Failed to load profile. Please make sure to run the provided SQL setup script in your Supabase project.");
            console.error(error.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        getProfile();
    }, [getProfile]);

    const handleUpdateProfile = async () => {
        if (!user) return;
        setIsSaving(true);
        setError(null);

        try {
            const updates = {
                id: user.id,
                full_name: fullName,
                Designation: role,
                notification_preferences: notifications,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabase.from('profiles').upsert(updates);
            if (error) throw error;
            alert('Profile updated successfully!');
        } catch (error: any) {
            setError(error.message);
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!user) return;
        
        try {
            if (!event.target.files || event.target.files.length === 0) {
                throw new Error('You must select an image to upload.');
            }

            setIsUploading(true);
            setError(null);
            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const filePath = `${user.id}/${Math.random()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
            const publicUrl = data.publicUrl;
            
            const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);

            if (updateError) throw updateError;
            
            setAvatarUrl(publicUrl);
            
        } catch (error: any) {
            setError(error.message);
        } finally {
            setIsUploading(false);
        }
    };

    const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setNotifications(prev => ({ ...prev, [name]: checked }));
    }
    
    if(isBuildingPortfolio) {
        return <PortfolioEditorPage onBack={() => setIsBuildingPortfolio(false)} />
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <p>Loading profile...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Profile & Settings</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Manage your account details and preferences.</p>
            </header>

            {error && <p className="p-4 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-200 rounded-lg">{error}</p>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left side: Profile Card */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center sticky top-24">
                        <div className="relative w-24 h-24 mx-auto mb-4">
                            <img 
                                src={avatarUrl || `https://ui-avatars.com/api/?name=${encodeURI(fullName || user?.email || '')}&background=4f46e5&color=fff`} 
                                alt="User avatar" 
                                className="w-24 h-24 rounded-full ring-4 ring-indigo-500/30 object-cover" 
                            />
                             {isUploading && <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center"><div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div></div>}
                        </div>

                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{fullName}</h2>
                        <p className="text-indigo-500 dark:text-indigo-400">{role}</p>
                        
                        <input type="file" ref={avatarInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" disabled={isUploading}/>
                        <Button variant="secondary" onClick={() => avatarInputRef.current?.click()} disabled={isUploading} className="mt-6 w-full text-sm">
                            {isUploading ? 'Uploading...' : 'Change Picture'}
                        </Button>
                    </div>
                </div>

                {/* Right side: Settings forms */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Personal Information */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                             <h3 className="text-xl font-semibold">Personal Information</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <InputField label="Full Name" name="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                            <InputField label="Role" name="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Lead Designer" />
                            <InputField label="Email Address" name="email" type="email" value={user?.email || ''} disabled />
                        </div>
                        <div className="p-6 bg-gray-50 dark:bg-gray-900/70 rounded-b-xl text-right">
                            <Button variant="primary" onClick={handleUpdateProfile} disabled={isSaving}>
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </div>
                    
                     {/* Online Portfolio */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
                            <PortfolioIcon className="w-6 h-6" />
                            <h3 className="text-xl font-semibold">Online Portfolio</h3>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-600 dark:text-gray-300 mb-4">Showcase your work and collect leads from our community with a public portfolio page.</p>
                             <Button variant="primary" onClick={() => setIsBuildingPortfolio(true)}>Manage Portfolio</Button>
                        </div>
                    </div>

                    {/* Notifications */}
                    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                             <h3 className="text-xl font-semibold">Notifications</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <ToggleSwitch label="Email Notifications" description="Get notified about project updates via email." name="email" checked={notifications.email} onChange={handleNotificationChange} />
                            <ToggleSwitch label="Push Notifications" description="Receive push notifications for important alerts." name="push" checked={notifications.push} onChange={handleNotificationChange} />
                            <ToggleSwitch label="Monthly Newsletter" description="Subscribe to our monthly newsletter." name="newsletter" checked={notifications.newsletter} onChange={handleNotificationChange} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, name, type = 'text', ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <input
            id={name}
            name={name}
            type={type}
            className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:opacity-50"
            {...props}
        />
    </div>
);
const TextareaField: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, name, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <textarea
            id={name}
            name={name}
            className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            {...props}
        />
    </div>
);


const ToggleSwitch: React.FC<{ label: string; description: string; name: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ label, description, name, checked, onChange }) => (
    <div className="flex items-center justify-between">
        <div>
            <p className="font-medium text-gray-800 dark:text-gray-200">{label}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <label htmlFor={name} className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id={name} name={name} className="sr-only peer" checked={checked} onChange={onChange} />
            <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
        </label>
    </div>
);

const Rating: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
            <StarIcon
                key={i}
                className={`w-5 h-5 ${i < rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}`}
                filled={i < rating}
            />
        ))}
    </div>
);

// This is a stand-in for the actual DesignerProfilePage to avoid prop drilling issues in the preview
const DesignerProfilePage: React.FC<{ designer: any; onBack: () => void; }> = ({ designer, onBack }) => {
    return (
        <div className="space-y-12">
            <header>
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <img src={designer.avatar} alt={designer.name} className="w-32 h-32 rounded-full ring-4 ring-offset-4 ring-offset-gray-100 dark:ring-offset-black ring-indigo-500 flex-shrink-0" />
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{designer.name}</h1>
                        <p className="mt-1 text-xl text-indigo-500 dark:text-indigo-400">{designer.specialty}</p>
                        <p className="mt-2 text-gray-500 dark:text-gray-400">{designer.location}</p>
                         <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
                            {designer.tags.map((tag:string) => (
                                <span key={tag} className="px-2.5 py-1 text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-10">
                    <section>
                        <h2 className="text-2xl font-bold border-b border-gray-200 dark:border-gray-800 pb-2 mb-4">About {designer.name}</h2>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{designer.about}</p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold border-b border-gray-200 dark:border-gray-800 pb-2 mb-4">Portfolio</h2>
                        <div className="grid grid-cols-2 gap-4">
                            {designer.portfolioImages.map((img:string, index:number) => (
                                <div key={index} className="aspect-w-1 aspect-h-1">
                                    <img src={img} alt={`Portfolio work ${index + 1}`} className="w-full h-full object-cover rounded-lg shadow-md" />
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-1 space-y-10">
                    <section className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                        <h2 className="text-xl font-bold mb-4">Services Offered</h2>
                        <ul className="space-y-2">
                            {designer.services.map((service:string) => (
                                <li key={service} className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full flex-shrink-0"></span>
                                    {service}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    );
};


export default ProfilePage;