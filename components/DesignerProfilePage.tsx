import React from 'react';
import { Designer } from '../types';
import Button from './Button';
import { ArrowLeftIcon, StarIcon } from './icons';

interface DesignerProfilePageProps {
    designer: Designer;
    onBack: () => void;
}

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

const DesignerProfilePage: React.FC<DesignerProfilePageProps> = ({ designer, onBack }) => {
    return (
        <div className="space-y-12">
            {/* Header */}
            <header>
                 <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-6">
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to all professionals
                </button>
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <img src={designer.avatar} alt={designer.name} className="w-32 h-32 rounded-full ring-4 ring-offset-4 ring-offset-gray-100 dark:ring-offset-black ring-indigo-500 flex-shrink-0" />
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{designer.name}</h1>
                        <p className="mt-1 text-xl text-indigo-500 dark:text-indigo-400">{designer.specialty}</p>
                        <p className="mt-2 text-gray-500 dark:text-gray-400">{designer.location}</p>
                         <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
                            {designer.tags.map(tag => (
                                <span key={tag} className="px-2.5 py-1 text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                     <div className="md:ml-auto">
                        <Button variant="primary" className="w-full md:w-auto">Contact {designer.name.split(' ')[0]}</Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-10">
                    {/* About Section */}
                    <section>
                        <h2 className="text-2xl font-bold border-b border-gray-200 dark:border-gray-800 pb-2 mb-4">About {designer.name}</h2>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{designer.about}</p>
                    </section>

                    {/* Portfolio Section */}
                    <section>
                        <h2 className="text-2xl font-bold border-b border-gray-200 dark:border-gray-800 pb-2 mb-4">Portfolio</h2>
                        <div className="grid grid-cols-2 gap-4">
                            {designer.portfolioImages.map((img, index) => (
                                <div key={index} className="aspect-w-1 aspect-h-1">
                                    <img src={img} alt={`Portfolio work ${index + 1}`} className="w-full h-full object-cover rounded-lg shadow-md" />
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-1 space-y-10">
                    {/* Services Section */}
                    <section className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                        <h2 className="text-xl font-bold mb-4">Services Offered</h2>
                        <ul className="space-y-2">
                            {designer.services.map(service => (
                                <li key={service} className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full flex-shrink-0"></span>
                                    {service}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Reviews Section */}
                    <section>
                         <h2 className="text-xl font-bold mb-4">Client Reviews</h2>
                         <div className="space-y-6">
                            {designer.reviews.map((review, index) => (
                                <div key={index} className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="font-semibold text-gray-800 dark:text-gray-200">{review.client}</p>
                                        <Rating rating={review.rating} />
                                    </div>
                                    <blockquote className="text-gray-600 dark:text-gray-400 italic">"{review.quote}"</blockquote>
                                </div>
                            ))}
                         </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default DesignerProfilePage;
